package controllers

import (
	"context"
	"fmt"
	"net/http"

	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"

	"go.mongodb.org/mongo-driver/mongo"
)

// resend the email otp with cooldown

func ResendEmailOtp(client *mongo.Client, redisClient *redis.Client) gin.HandlerFunc {
    return func(c *gin.Context) {

        var req struct {
            Email string `json:"email" binding:"required"`
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Email required"})
            return
        }

        key := fmt.Sprintf("otp:email:%s", req.Email)

        // 1. Handle Redis Rate-limiting/Cooldown checks
        cooldown, err := utils.HandleOtpResendBackoff(redisClient, key)
        if err != nil {
            c.JSON(http.StatusTooManyRequests, gin.H{"error": err.Error()})
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        editorCollection := database.OpenCollection("editors", client)

        // 2. Locate user metadata via unique email
        var user models.User
        if err := editorCollection.FindOne(ctx, bson.M{
            "email": req.Email,
        }).Decode(&user); err != nil {
            c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
            return
        }

        if user.IsEmailVerified {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Email already verified"})
            return
        }

        // 3. Generate and format new credentials
        otp := utils.GenerateOtp()
        otpHash, _ := utils.HashPassword(otp)

        // 4. Update using explicitly verified email to bypass ID mapping mismatch issues
        result, err := editorCollection.UpdateOne(
            ctx,
            bson.M{"email": req.Email},
            bson.M{
                "$set": bson.M{
                    "otp_hash":   otpHash,
                    "otp_expiry": time.Now().Add(10 * time.Minute),
                    "updated_at": time.Now(),
                },
            },
        )

        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to resend otp"})
            return
        }

        // 5. Fail-safe protection check: Did MongoDB actually mutate a record?
        if result.MatchedCount == 0 {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to sync user records"})
            return
        }

        // 6. Asynchronously send plain OTP email code
        go utils.SendOTPEmail(req.Email, otp)

        c.JSON(http.StatusOK, gin.H{
            "message":  "OTP resent successfully",
            "cooldown": int(cooldown.Seconds()),
        })
    }
}



 // resend phone otp with cooldown

  func ResendPhoneOtp(client *mongo.Client, redisClient *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		var req struct {
			UserID string `json:"user_id" binding:"required"`
		}

		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "User Id required"})
			return
		}

		userID, err := primitive.ObjectIDFromHex(req.UserID)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		editorCollection := database.OpenCollection("editors", client)

		var user models.User
		if err := editorCollection.FindOne(ctx, bson.M{"_id": userID}).Decode(&user); err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		if user.IsPhoneVerified {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Phone already verified"})
			return
		}

		//  Proper redis backoff with cooldown return
		cooldown, err := utils.HandleOtpResendBackoff(
			redisClient,
			fmt.Sprintf("otp:phone:%s", user.ID.Hex()),
		)
		if err != nil {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": err.Error()})
			return
		}

		verificationID, err := utils.MessageCentralSendOTP(user.Phone)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send OTP"})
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
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update verification"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message":  "Phone OTP resent successfully",
			"cooldown": int(cooldown.Seconds()),
		})
	}
}