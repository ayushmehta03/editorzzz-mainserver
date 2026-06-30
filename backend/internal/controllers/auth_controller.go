package controllers

import (
	"context"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"

	"go.mongodb.org/mongo-driver/mongo"
	"golang.org/x/crypto/bcrypt"
)
type UpdateProfileReq struct {
	Bio       *string   `json:"bio"`
	Skills    *[]string `json:"skills"`
}
func RegisterUser(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {

        var user models.User

        // 1. Bind and validate input data
        if err := c.ShouldBindJSON(&user); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input data"})
            return
        }

        validate := validator.New()
        if err := validate.Struct(user); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{
                "error":   "Validation failed",
                "details": err.Error(),
            })
            return
        }

        hashedPassword, err := utils.HashPassword(user.PasswordHash)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Internal server error"})
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        editorCollection := database.OpenCollection("editors", client)

        // FIXED: Clean and normalize the phone number input
        cleanedPhone := strings.TrimSpace(user.Phone)
        isNumeric := true
        for _, r := range cleanedPhone {
            if r < '0' || r > '9' {
                isNumeric = false
                break
            }
        }
        
        if isNumeric && len(cleanedPhone) == 10 {
            cleanedPhone = "+91" + cleanedPhone
        }

        filter := bson.M{
            "$or": []bson.M{
                {"username": user.UserName},
                {"phone":    cleanedPhone},
            },
        }

        var existingUser models.User
        err = editorCollection.FindOne(ctx, filter).Decode(&existingUser)
        if err == nil {
            if existingUser.UserName == user.UserName {
                c.JSON(http.StatusConflict, gin.H{"error": "Username already exists"})
                return
            }
            c.JSON(http.StatusConflict, gin.H{"error": "Phone number already exists"})
            return
        } else if err != mongo.ErrNoDocuments {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check existing user"})
            return
        }

        avatarURL := fmt.Sprintf(
            "https://api.dicebear.com/7.x/initials/svg?seed=%s",
            url.QueryEscape(user.UserName),
        )

        verificationID, err := utils.MessageCentralSendOTP(cleanedPhone)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send phone OTP"})
            return
        }

        otp := utils.GenerateOtp()
        otpHash, _ := utils.HashPassword(otp)

        if user.ID.IsZero() {
            user.ID = primitive.NewObjectID()
        }

        user.Phone = cleanedPhone 
        user.PasswordHash = hashedPassword
        user.IsPhoneVerified = false
        user.VerificationID = verificationID
        user.ProfileImage = avatarURL
        user.OtpHash = otpHash
        user.OtpExpiry = time.Now().Add(10 * time.Minute)
        user.Role = "editor"
        user.Ban = false
        user.CreatedAt = time.Now()
        user.UpdatedAt = time.Now()

        if _, err := editorCollection.InsertOne(ctx, user); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to register user"})
            return
        }

        c.JSON(http.StatusCreated, gin.H{
            "message": "Account registered successfully. Please verify your phone.",
            "id":      user.ID.Hex(),
        })
    }
}

func LoginWithPassword(client *mongo.Client) gin.HandlerFunc {
    editorCollection := database.OpenCollection("editors", client)

    return func(c *gin.Context) {
        var req struct {
            Identifier string `json:"identifier" binding:"required"` // Username or Phone
            Password   string `json:"password" binding:"required"`
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
            return
        }

        ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
        defer cancel()

        inputIdentifier := strings.TrimSpace(req.Identifier)
        
       
        formattedPhone := inputIdentifier
        isNumeric := true
        for _, r := range inputIdentifier {
            if r < '0' || r > '1' { // simple digit checking
                if r < '0' || r > '9' {
                    isNumeric = false
                    break
                }
            }
        }
        
        if isNumeric && len(inputIdentifier) == 10 {
            formattedPhone = "+91" + inputIdentifier
        }

        var user models.User
        filter := bson.M{
            "$or": []bson.M{
                {"username": inputIdentifier},
                {"phone":    inputIdentifier},
                {"phone":    formattedPhone},
            },
        }

        err := editorCollection.FindOne(ctx, filter).Decode(&user)
        if err != nil {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid identifier or password"})
            return
        }

        if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid identifier or password"})
            return
        }

        if !user.IsPhoneVerified {
            phone := strings.TrimSpace(user.Phone)
            verificationID, err := utils.MessageCentralSendOTP(phone)
            if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send phone OTP"})
                return
            }

            _, err = editorCollection.UpdateOne(
                ctx,
                bson.M{"_id": user.ID},
                bson.M{
                    "$set": bson.M{
                        "verification_id": verificationID,
                        "updated_at":      time.Now(),
                    },
                },
            )
            if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to store verification session"})
                return
            }

            c.JSON(http.StatusForbidden, gin.H{
                "error":    "Phone verification required",
                "redirect": "/verify-phone",
                "id":       user.ID.Hex(), 
            })
            return
        }

        token, err := utils.GenerateToken(user.ID.Hex(), user.UserName, user.Role)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate session"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "message": "Login successful",
            "token":   token,
        })
    }
}
func Logout() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.JSON(http.StatusOK, gin.H{
            "message": "User logged out. Clear your local storage.",
        })
    }
}
func GetCurrentUser(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"user_id": c.GetString("user_id"),
		"email":   c.GetString("email"),
		"role":    c.GetString("role"),
	})
}

func Forgetpassword(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        var req struct {
            Identifier string `json:"identifier" binding:"required"` // Username or Phone
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        editorCollection := database.OpenCollection("editors", client)
        
        // Look up by username OR phone number
        filter := bson.M{
            "$or": []bson.M{
                {"username": req.Identifier},
                {"phone": req.Identifier},
            },
        }

        var user models.User
        err := editorCollection.FindOne(ctx, filter).Decode(&user)
        if err != nil {
            c.JSON(http.StatusNotFound, gin.H{"error": "No account found"})
            return
        }

        // Clean phone string and trigger Message Central OTP
        phone := strings.TrimSpace(user.Phone)
        verificationID, err := utils.MessageCentralSendOTP(phone)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send phone OTP"})
            return
        }

        // Save only the external verification ID to track this transaction
        update := bson.M{
            "$set": bson.M{
                "verification_id": verificationID,
                "updated_at":      time.Now(),
            },
        }

        _, err = editorCollection.UpdateOne(ctx, bson.M{"_id": user.ID}, update)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to initiate password reset"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "message": "OTP sent to your registered phone number",
        })
    }
}


func ResetPassword(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        var req struct {
            Identifier  string `json:"identifier" binding:"required"` 
            OTP         string `json:"otp" binding:"required"`        
            NewPassword string `json:"new_password" binding:"required"`
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        editorCollection := database.OpenCollection("editors", client)

        filter := bson.M{
            "$or": []bson.M{
                {"username": req.Identifier},
                {"phone": req.Identifier},
            },
        }

        var user models.User
        err := editorCollection.FindOne(ctx, filter).Decode(&user)
        if err != nil {
            c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
            return
        }

        if user.VerificationID == "" {
            c.JSON(http.StatusBadRequest, gin.H{"error": "No active phone verification found"})
            return
        }

        if err := utils.MessageCentralVerifyOTP(user.VerificationID, req.OTP); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired OTP"})
            return
        }

        hashedPassword, err := utils.HashPassword(req.NewPassword)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process password"})
            return
        }

        update := bson.M{
            "$set": bson.M{
                "password": hashedPassword,
                "updated_at":   time.Now(),
            },
            "$unset": bson.M{
                "verification_id": "", 
            },
        }

        _, err = editorCollection.UpdateOne(ctx, bson.M{"_id": user.ID}, update)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reset password"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "message": "Password reset successful",
        })
    }
}
func CheckPhoneCooldown(redisClient *redis.Client, mongoClient *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        userID := c.Query("user_id")
        identifier := c.Query("identifier") 

        ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
        defer cancel()

        if userID == "" && identifier != "" {
            editorCollection := database.OpenCollection("editors", mongoClient)
            filter := bson.M{
                "$or": []bson.M{
                    {"username": identifier},
                    {"phone":    identifier},
                },
            }

            var user struct {
                ID primitive.ObjectID `bson:"_id"`
            }
            if err := editorCollection.FindOne(ctx, filter).Decode(&user); err == nil {
                userID = user.ID.Hex()
            }
        }

        if userID == "" {
            c.JSON(http.StatusOK, gin.H{"cooldown": 0, "blocked": false})
            return
        }

        keyBase := fmt.Sprintf("otp:phone:%s", userID)
        blockKey := fmt.Sprintf("%s:block", keyBase)
        cooldownKey := fmt.Sprintf("%s:cooldown", keyBase)

        if blocked, _ := redisClient.Exists(ctx, blockKey).Result(); blocked == 1 {
            ttl, _ := redisClient.TTL(ctx, blockKey).Result()
            c.JSON(http.StatusOK, gin.H{"cooldown": int(ttl.Seconds()), "blocked": true})
            return
        }

        if exists, _ := redisClient.Exists(ctx, cooldownKey).Result(); exists == 1 {
            ttl, _ := redisClient.TTL(ctx, cooldownKey).Result()
            c.JSON(http.StatusOK, gin.H{"cooldown": int(ttl.Seconds()), "blocked": false})
            return
        }

        c.JSON(http.StatusOK, gin.H{"cooldown": 0, "blocked": false})
    }
}