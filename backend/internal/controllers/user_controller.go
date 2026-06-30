package controllers

import (
	"context"
	"net/http"
	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type UpdateProfileInput struct {
    FullName         string `json:"fullName"`
	Skills 				[]string  `json:"skills"`
    UserName         string `json:"userName"`
    Bio              string `json:"bio"`
    ProfileImage     string `json:"profileImage"`
    ShowOnHiringPage bool   `json:"showOnHiringPage"`
    EmploymentStatus string `json:"employmentStatus"`
}



func GetUser(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {

        userIdHex := c.Param("id")
        profileUserID, err := primitive.ObjectIDFromHex(userIdHex)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
            return
        }

        currentUserHex := c.GetString("user_id")
        var currentUserID primitive.ObjectID
        if currentUserHex != "" {
            currentUserID, _ = primitive.ObjectIDFromHex(currentUserHex)
        }

        ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
        defer cancel()

        editorCollection := database.OpenCollection("editors", client)
        submissionCollection := database.OpenCollection("submissions", client)

        var editor models.User
        err = editorCollection.FindOne(ctx, bson.M{"_id": profileUserID}).Decode(&editor)
        if err != nil {
            c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
            return
        }

        pipeline := mongo.Pipeline{
            {{"$match", bson.M{
                "user_id":   profileUserID,
                "is_judged": true,
            }}},
            {{"$sort", bson.M{"created_at": -1}}},

            {{"$lookup", bson.M{
                "from":         "editors",
                "localField":   "user_id",
                "foreignField": "_id",
                "as":           "author",
            }}},

            {{"$lookup", bson.M{
                "from":         "likes",
                "localField":   "_id",
                "foreignField": "submission_id",
                "as":           "likes",
            }}},

            {{"$lookup", bson.M{
                "from":         "suggestions",
                "localField":   "_id",
                "foreignField": "submission_id",
                "as":           "suggestions",
            }}},

            {{"$lookup", bson.M{
                "from":         "tournaments",
                "localField":   "tournament_id",
                "foreignField": "_id",
                "as":           "tournament",
            }}},

            {{"$addFields", bson.M{
                "user_id": bson.M{
                    "$arrayElemAt": bson.A{"$author._id", 0},
                },

                "username": bson.M{
                    "$arrayElemAt": bson.A{"$author.username", 0},
                },

                "profile_pic": bson.M{
                    "$arrayElemAt": bson.A{"$author.profile_image", 0},
                },

                "like_count": bson.M{
                    "$size": "$likes",
                },

                "suggestion_count": bson.M{
                    "$size": "$suggestions",
                },

                // FIXED: Changed from "$likes.user_id" to "$likes.userId" to match your models.Like struct keys
                "liked": bson.M{
                    "$in": bson.A{currentUserID, "$likes.userId"},
                },

                "tournament_title": bson.M{
                    "$arrayElemAt": bson.A{"$tournament.title", 0},
                },

                "tournament_number": bson.M{
                    "$arrayElemAt": bson.A{"$tournament.number", 0},
                },
            }}},

            {{"$project", bson.M{
                "_id":               1,
                "media_url":         1,
                "media_type":        1,
                "user_id":           1,
                "username":          1,
                "profile_pic":       1,
                "tournament_id":     1,
                "tournament_title":  1,
                "tournament_number": 1,
                "like_count":        1,
                "suggestion_count":  1,
                "liked":             1,
                "created_at":        1,
            }}},
        }

        cursor, err := submissionCollection.Aggregate(ctx, pipeline)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Error fetching posts"})
            return
        }

        var posts []bson.M
        if err = cursor.All(ctx, &posts); err != nil {
            posts = []bson.M{}
        }

        for _, post := range posts {
            if id, ok := post["_id"].(primitive.ObjectID); ok {
                post["_id"] = id.Hex()
            }
            if uid, ok := post["user_id"].(primitive.ObjectID); ok {
                post["user_id"] = uid.Hex()
            }
            if tid, ok := post["tournament_id"].(primitive.ObjectID); ok {
                post["tournament_id"] = tid.Hex()
            }
        }

        c.JSON(http.StatusOK, gin.H{
            "user": gin.H{
                "id":                  editor.ID.Hex(),
                "name":                editor.FullName,
                "username":            editor.UserName,
                "skills":              editor.Skills,
                "profile_image":       editor.ProfileImage,
                "bio":                 editor.Bio,
                "total_score":         editor.TotalScore,
                "is_verified":         editor.IsBlueTickP,
                "is_hiring_listed":    editor.IsHiringListed,
                "show_on_hiring_page": editor.ShowOnHiringPage,
                "employment_status":   editor.EmploymentStatus,
            },
            "posts": posts,
        })
    }
}

func GetMe(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIdHex := c.GetString("user_id")
		if userIdHex == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}
		userId, err := primitive.ObjectIDFromHex(userIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
			return
		}

		editorCol := database.OpenCollection("editors", client)
		submissionCol := database.OpenCollection("submissions", client)

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		var user models.User
		err = editorCol.FindOne(ctx, bson.M{"_id": userId}).Decode(&user)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		pipeline := mongo.Pipeline{
			{{"$match", bson.M{
				"user_id":   userId,
				"is_judged": true,
			}}},
			{{"$sort", bson.M{"created_at": -1}}},
			{{"$lookup", bson.M{
				"from":         "editors",
				"localField":   "user_id",
				"foreignField": "_id",
				"as":           "author",
			}}},
			{{"$lookup", bson.M{
				"from":         "likes",
				"localField":   "_id",
				"foreignField": "submission_id",
				"as":           "likes",
			}}},
			{{"$lookup", bson.M{
				"from":         "suggestions",
				"localField":   "_id",
				"foreignField": "submission_id",
				"as":           "suggestions",
			}}},
			{{"$lookup", bson.M{
				"from":         "tournaments",
				"localField":   "tournament_id",
				"foreignField": "_id",
				"as":           "tournament",
			}}},
			{{"$addFields", bson.M{
				"user_id": bson.M{
					"$arrayElemAt": bson.A{"$author._id", 0},
				},
				"username": bson.M{
					"$arrayElemAt": bson.A{"$author.username", 0},
				},
				"profile_pic": bson.M{
					"$arrayElemAt": bson.A{"$author.profile_image", 0},
				},
				"like_count": bson.M{
					"$size": "$likes",
				},
				"suggestion_count": bson.M{
					"$size": "$suggestions",
				},
				"liked": bson.M{
					"$in": bson.A{userId, "$likes.user_id"},
				},
				"tournament_title": bson.M{
					"$arrayElemAt": bson.A{"$tournament.title", 0},
				},
				"tournament_number": bson.M{
					"$arrayElemAt": bson.A{"$tournament.number", 0},
				},
			}}},
			{{"$project", bson.M{
				"_id":               1,
				"title":             1,
				"media_url":         1,
				"media_type":        1,
				"user_id":           1,
				"username":          1,
				"profile_pic":       1,
				"tournament_id":     1,
				"tournament_title":  1,
				"tournament_number": 1,
				"like_count":        1,
				"suggestion_count":  1,
				"liked":             1,
				"points":            1,
				"created_at":        1,
			}}},
		}

		cursor, err := submissionCol.Aggregate(ctx, pipeline)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Error fetching posts"})
			return
		}

		var posts []bson.M
		if err = cursor.All(ctx, &posts); err != nil {
			posts = []bson.M{}
		}

		for _, post := range posts {
			if oid, ok := post["_id"].(primitive.ObjectID); ok {
				post["_id"] = oid.Hex()
			}
			if uid, ok := post["user_id"].(primitive.ObjectID); ok {
				post["user_id"] = uid.Hex()
			}
			if tid, ok := post["tournament_id"].(primitive.ObjectID); ok {
				post["tournament_id"] = tid.Hex()
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"user": gin.H{
				"id":                     user.ID.Hex(),
				"skills":					user.Skills,
				"name":                   user.FullName,
				"username":               user.UserName,
				"bio":                    user.Bio,
				"employment_status":      user.EmploymentStatus,
				"show_on_hiring_page":    user.ShowOnHiringPage,
				"profile_image":          user.ProfileImage,
				"is_hiring_listed":       user.IsHiringListed,
				"total_score":            user.TotalScore,
				"registered_tournaments": user.RegisteredTournaments,
				"is_verified":user.IsBlueTickP,
			},
			"posts": posts,
		})
	}
}


func UpdateProfile(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        userIdHex := c.GetString("user_id")
        userId, _ := primitive.ObjectIDFromHex(userIdHex)

        var input UpdateProfileInput
        if err := c.ShouldBindJSON(&input); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
            return
        }

        updateFields := bson.M{
            "updated_at": time.Now(),
            "show_on_hiring_page": input.ShowOnHiringPage,
        }

        if input.ShowOnHiringPage {
            updateFields["employment_status"] = "OPEN_TO_WORK"
        } else if input.EmploymentStatus != "" {
            updateFields["employment_status"] = input.EmploymentStatus
        }

        if input.FullName != "" { updateFields["name"] = input.FullName }
        if input.UserName != "" { updateFields["username"] = input.UserName }
        if input.Bio != ""      { updateFields["bio"] = input.Bio }
        if input.ProfileImage != "" { updateFields["profile_image"] = input.ProfileImage }
		if len(input.Skills)!=0 {updateFields["skills"]=input.Skills}

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        editorCol := database.OpenCollection("editors", client)
        _, err := editorCol.UpdateOne(ctx, bson.M{"_id": userId}, bson.M{"$set": updateFields})
        
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
            return
        }
        c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully"})
    }
}


func GetMyPosts(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIdHex := c.GetString("user_id")
		if userIdHex == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}
		userID, err := primitive.ObjectIDFromHex(userIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
			return
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 15*time.Second)
		defer cancel()

		editorCollection := database.OpenCollection("editors", client)
		submissionCollection := database.OpenCollection("submissions", client)

		var user models.User
		if err := editorCollection.FindOne(ctx, bson.M{"_id": userID}).Decode(&user); err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		pipeline := mongo.Pipeline{
    {{"$match", bson.M{
        "user_id":   userID,
        "is_judged": true,
    }}},
    {{"$sort", bson.M{"created_at": -1}}},
    {{"$lookup", bson.M{
        "from":         "likes",
        "localField":   "_id",
        "foreignField": "submission_id",
        "as":           "likes",
    }}},
    // NEW: separately check whether the current user liked it
    {{"$lookup", bson.M{
        "from": "likes",
        "let":  bson.M{"submissionId": "$_id"},
        "pipeline": mongo.Pipeline{
            {{"$match", bson.M{
                "$expr": bson.M{
                    "$and": bson.A{
                        bson.M{"$eq": bson.A{"$submission_id", "$$submissionId"}},
                        bson.M{"$eq": bson.A{"$user_id", userID}},
                    },
                },
            }}},
        },
        "as": "user_like",
    }}},
    {{"$lookup", bson.M{
        "from":         "suggestions",
        "localField":   "_id",
        "foreignField": "submission_id",
        "as":           "suggestions",
    }}},
    {{"$lookup", bson.M{
        "from":         "tournaments",
        "localField":   "tournament_id",
        "foreignField": "_id",
        "as":           "tournament",
    }}},
    {{"$addFields", bson.M{
        "like_count":        bson.M{"$size": "$likes"},
        "suggestion_count":  bson.M{"$size": "$suggestions"},
        "tournament_title":  bson.M{"$arrayElemAt": bson.A{"$tournament.title", 0}},
        "tournament_number": bson.M{"$arrayElemAt": bson.A{"$tournament.number", 0}},
        "liked": bson.M{
            "$gt": bson.A{bson.M{"$size": "$user_like"}, 0},
        },
    }}},
    {{"$project", bson.M{
        "_id":               1,
        "media_url":         1,
        "media_type":        1,
        "tournament_id":     1,
        "tournament_title":  1,
        "tournament_number": 1,
        "like_count":        1,
        "suggestion_count":  1,
        "liked":             1, 
        "created_at":        1,
    }}},
}

		cursor, err := submissionCollection.Aggregate(ctx, pipeline)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Error fetching posts"})
			return
		}
		defer cursor.Close(ctx)

		var posts []bson.M
		if err = cursor.All(ctx, &posts); err != nil {
			posts = []bson.M{}
		}

		for _, post := range posts {
			if id, ok := post["_id"].(primitive.ObjectID); ok {
				post["_id"] = id.Hex()
			}
			if tid, ok := post["tournament_id"].(primitive.ObjectID); ok {
				post["tournament_id"] = tid.Hex()
			}
			// inject author info — same for every post since this is "my posts"
			post["user_id"] = user.ID.Hex()
			post["username"] = user.UserName
			post["profile_pic"] = user.ProfileImage
		}

		c.JSON(http.StatusOK, gin.H{"posts": posts})
	}
}