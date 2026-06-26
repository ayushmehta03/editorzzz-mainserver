package controllers

import (
	"context"
	"fmt"
	"net/http"
	"net/url"
	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/bson"

	//	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"golang.org/x/crypto/bcrypt"
)
type UpdateProfileReq struct {
	Bio       *string   `json:"bio"`
	Skills    *[]string `json:"skills"`
}


// register user api
func RegisterUser(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		var user models.User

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

		filter := bson.M{
			"$or": []bson.M{
				{"email": user.Email},
				{"username": user.UserName},
			},
		}

		count, err := editorCollection.CountDocuments(ctx, filter)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check existing user"})
			return
		}

		if count > 0 {
			c.JSON(http.StatusConflict, gin.H{"error": "User already exists"})
			return
		}

		seed := user.UserName
		if seed == "" {
			seed = user.Email
		}

		avatarURL := fmt.Sprintf(
			"https://api.dicebear.com/7.x/initials/svg?seed=%s",
			url.QueryEscape(seed),
		)

		// generate OTP for phone email verification and hash it before saving to database, set expiry time for otp as 10 minutes from now
		otp := utils.GenerateOtp()
		otpHash, _ := utils.HashPassword(otp)

		user.PasswordHash = hashedPassword
		user.IsEmailVerified = false
		user.IsPhoneVerified = false
		user.ProfileImage = avatarURL
		user.OtpHash = otpHash
		user.OtpExpiry = time.Now().Add(10 * time.Minute)
		user.Role = "editor"
		user.CreatedAt = time.Now()
		user.Ban=false
		user.UpdatedAt = time.Now()

		if _, err := editorCollection.InsertOne(ctx, user); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to register user"})
			return
		}

		// send EMAIL otp (plain otp, async)
		go utils.SendOTPEmail(user.Email, otp)

		c.JSON(http.StatusCreated, gin.H{
			"message": "Account registered successfully. Please verify your email.",
		})
	}
}

// login via email or username + password

func LoginWithPassword(client *mongo.Client) gin.HandlerFunc {
    editorCollection := database.OpenCollection("editors", client)

    return func(c *gin.Context) {
        var req struct {
            Identifier string `json:"identifier" binding:"required"`
            Password   string `json:"password" binding:"required"`
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
            return
        }

        ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
        defer cancel()

        var user models.User
        filter := bson.M{
            "$or": []bson.M{
                {"email": req.Identifier},
                {"username": req.Identifier},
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
if !user.IsEmailVerified {

    otp := utils.GenerateOtp()
    otpHash, err := utils.HashPassword(otp)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{
            "error": "Failed to generate email OTP",
        })
        return
    }

    _, err = editorCollection.UpdateOne(
        ctx,
        bson.M{"_id": user.ID},
        bson.M{
            "$set": bson.M{
                "otpHash":   otpHash,
                "otpExpiry": time.Now().Add(10 * time.Minute),
            },
        },
    )

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{
            "error": "Failed to save email OTP",
        })
        return
    }

    go utils.SendOTPEmail(user.Email, otp)

    c.JSON(http.StatusForbidden, gin.H{
        "error":    "Email not verified",
        "redirect": "/verify-email",
        "email":    user.Email,
    })

    return
}
if !user.IsPhoneVerified {

    verificationId, err := utils.MessageCentralSendOTP(user.Phone)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{
            "error": "Failed to send phone OTP",
        })
        return
    }

    _, err = editorCollection.UpdateOne(
        ctx,
        bson.M{"_id": user.ID},
        bson.M{
            "$set": bson.M{
                "phoneVerificationId": verificationId,
            },
        },
    )

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{
            "error": "Failed to store verification session",
        })
        return
    }

    c.JSON(http.StatusForbidden, gin.H{
        "error":    "Phone verification required",
        "redirect": "/verify-phone",
        "id": user.ID.Hex(),
    })
    return
}

		

        token, err := utils.GenerateToken(user.ID.Hex(), user.Email, user.Role)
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

 /*func AddInfo(client *mongo.Client)gin.HandlerFunc{
	return func(c *gin.Context){

	 userIdHex:=c.GetString("user_id")
	 if userIdHex==""{
		c.JSON(http.StatusUnauthorized,gin.H{"error":"Unauthorized"})
		return 
	 }

	 userId,err:=primitive.ObjectIDFromHex(userIdHex)

	 if err!=nil{
		c.JSON(http.StatusBadRequest,gin.H{"error":"Invalid user id"})
		return 
	 }

	 var req UpdateProfileReq

	 if err:=c.ShouldBindJSON(&req);err!=nil{
		c.JSON(http.StatusBadRequest,gin.H{
			"message":"Invalid input data",
		})
		return 
	 }

	 updateFields := bson.M{}

		if req.Bio != nil {
			updateFields["bio"] = *req.Bio
		}

		if req.Skills != nil {
			updateFields["skills"] = *req.Skills
		}

		

		if len(updateFields) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"message": "No fields provided for update",
			})
			return
		}

	 ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

	 defer cancel()

	 editorCollection:=database.OpenCollection("editors",client)

	 _,err=editorCollection.UpdateOne(ctx,bson.M{"_id":userId},bson.M{"$set":updateFields})

    if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"message": "Failed to update profile",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Profile updated successfully",
		})

	}
} */

func Forgetpassword(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Identifier string `json:"identifier" binding:"required"`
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
				{"email": req.Identifier},
				{"username": req.Identifier},
			},
		}

		var user models.User
		err := editorCollection.FindOne(ctx, filter).Decode(&user)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "No account found"})
			return
		}

		otp := utils.GenerateOtp()
		otpHash, _ := utils.HashPassword(otp)

		update := bson.M{
			"$set": bson.M{
				"otpHash":   otpHash,
				"otpExpiry": time.Now().UTC().Add(10 * time.Minute),
			},
		}

		_, err = editorCollection.UpdateOne(ctx, filter, update)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate OTP"})
			return
		}

		go utils.SendOTPEmail(user.Email, otp)

		c.JSON(http.StatusOK, gin.H{
			"message": "OTP sent to your email",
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

		var user models.User
		filter := bson.M{
			"$or": []bson.M{
				{"email": req.Identifier},
				{"username": req.Identifier},
			},
		}

		err := editorCollection.FindOne(ctx, filter).Decode(&user)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		if user.OtpHash == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "No active OTP request found"})
			return
		}

		if time.Now().UTC().After(user.OtpExpiry) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "OTP expired"})
			return
		}

		if err := bcrypt.CompareHashAndPassword([]byte(user.OtpHash), []byte(req.OTP)); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid OTP"})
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
			},
			"$unset": bson.M{
				"otpHash":   "",
				"otpExpiry": "",
			},
		}

		_, err = editorCollection.UpdateOne(ctx, filter, update)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reset password"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Password reset successful",
		})
	}
}


func CheckEmailCooldown(redisClient *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		email := c.Query("email")
		if email == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Email parameter is required"})
			return
		}

		ctx := context.Background()
		keyBase := fmt.Sprintf("otp:email:%s", email)
		
		blockKey := fmt.Sprintf("%s:block", keyBase)
		cooldownKey := fmt.Sprintf("%s:cooldown", keyBase)

		blocked, err := redisClient.Exists(ctx, blockKey).Result()
		if err == nil && blocked == 1 {
			ttl, _ := redisClient.TTL(ctx, blockKey).Result()
			c.JSON(http.StatusOK, gin.H{
				"cooldown": int(ttl.Seconds()),
				"blocked":  true,
			})
			return
		}

		coolDownExist, err := redisClient.Exists(ctx, cooldownKey).Result()
		if err == nil && coolDownExist == 1 {
			ttl, _ := redisClient.TTL(ctx, cooldownKey).Result()
			c.JSON(http.StatusOK, gin.H{
				"cooldown": int(ttl.Seconds()),
				"blocked":  false,
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"cooldown": 30,
			"blocked":  false,
		})
	}
}

func CheckPhoneCooldown(redisClient *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID := c.Query("user_id")
		if userID == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "User ID is required"})
			return
		}

		ctx := context.Background()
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

		// 3. Mount fallback
		c.JSON(http.StatusOK, gin.H{"cooldown": 30, "blocked": false})
	}
}