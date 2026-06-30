package controllers

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func GetFeed(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        userIDHex := c.GetString("user_id")
        if userIDHex == "" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
            return
        }

        userID, err := primitive.ObjectIDFromHex(userIDHex)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
            return
        }

        page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
        limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
        if page < 1 { page = 1 }
        if limit <= 0 { limit = 10 }

        skip := (page - 1) * limit

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        submissionCol := database.OpenCollection("submissions", client)

        pipeline := mongo.Pipeline{
            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "tournaments"},
                {Key: "localField", Value: "tournament_id"},
                {Key: "foreignField", Value: "_id"},
                {Key: "as", Value: "tournament"},
            }}},
            {{Key: "$unwind", Value: "$tournament"}},

            {{Key: "$match", Value: bson.D{
                {Key: "tournament.status", Value: models.TournamentCompleted},
                {Key: "user_id", Value: bson.D{{Key: "$ne", Value: userID}}},
                {Key: "is_judged", Value: true},
            }}},

            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "editors"},
                {Key: "localField", Value: "user_id"},
                {Key: "foreignField", Value: "_id"},
                {Key: "as", Value: "user"},
            }}},
            {{Key: "$unwind", Value: "$user"}},

            // FIX part A: Get ALL likes for global count tracking
            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "likes"},
                {Key: "localField", Value: "_id"},
                {Key: "foreignField", Value: "submission_id"},
                {Key: "as", Value: "all_likes"},
            }}},

            // FIX part B: Separately check if CURRENT user liked it
            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "likes"},
                {Key: "let", Value: bson.D{{Key: "submissionId", Value: "$_id"}}},
                {Key: "pipeline", Value: mongo.Pipeline{
                    {{Key: "$match", Value: bson.D{
                        {Key: "$expr", Value: bson.D{
                            {Key: "$and", Value: bson.A{
                                bson.D{{Key: "$eq", Value: bson.A{"$submission_id", "$$submissionId"}}},
                                bson.D{{Key: "$eq", Value: bson.A{"$user_id", userID}}},
                            }},
                        }},
                    }}},
                }},
                {Key: "as", Value: "user_like"},
            }}},

            // 5. Join for Recent Suggestions (Limit 2 for PostCard preview)
            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "suggestions"},
                {Key: "let", Value: bson.D{{Key: "submissionId", Value: "$_id"}}},
                {Key: "pipeline", Value: mongo.Pipeline{
                    {{Key: "$match", Value: bson.D{
                        {Key: "$expr", Value: bson.D{
                            {Key: "$eq", Value: bson.A{"$submission_id", "$$submissionId"}},
                        }},
                    }}},
                    {{Key: "$sort", Value: bson.D{{Key: "created_at", Value: -1}}}},
                    {{Key: "$limit", Value: 2}},
                    {{Key: "$lookup", Value: bson.D{
                        {Key: "from", Value: "editors"},
                        {Key: "localField", Value: "user_id"},
                        {Key: "foreignField", Value: "_id"},
                        {Key: "as", Value: "editor_info"},
                    }}},
                    {{Key: "$unwind", Value: "$editor_info"}},
                    {{Key: "$project", Value: bson.D{
                        {Key: "_id", Value: 1},
                        {Key: "username", Value: 1},
                        {Key: "is_verified",Value: 1},
                        {Key: "user_id", Value: 1}, 
                        {Key: "text", Value: 1},
                        {Key: "profile_image", Value: "$editor_info.profile_image"},
                    }}},
                }},
                {Key: "as", Value: "recent_suggestions"},
            }}},

            {{Key: "$lookup", Value: bson.D{
                {Key: "from", Value: "suggestions"},
                {Key: "localField", Value: "_id"},
                {Key: "foreignField", Value: "submission_id"},
                {Key: "as", Value: "all_suggestions"},
            }}},

            {{Key: "$addFields", Value: bson.D{
                // FIX part C: Use the global array size for total count
                {Key: "like_count", Value: bson.D{{Key: "$size", Value: "$all_likes"}}}, 
                {Key: "suggestion_count", Value: bson.D{{Key: "$size", Value: "$all_suggestions"}}},
                {Key: "liked", Value: bson.D{
                    {Key: "$gt", Value: bson.A{bson.D{{Key: "$size", Value: "$user_like"}}, 0}},
                }},
            }}},

            {{Key: "$sort", Value: bson.D{{Key: "_id", Value: -1}}}},
            {{Key: "$skip", Value: skip}},
            {{Key: "$limit", Value: limit + 1}},

            {{Key: "$project", Value: bson.D{
                {Key: "_id", Value: 1},
                {Key: "media_url", Value: 1},
                {Key: "media_type", Value: 1},
                {Key: "like_count", Value: 1},
                {Key: "suggestion_count", Value: 1},
                {Key: "liked", Value: 1},
                {Key: "recent_suggestions", Value: 1},
                {Key: "username", Value: "$user.username"},
                {Key:"is_verified",Value:"$user.is_verified"},
                {Key: "user_id", Value: "$user._id"}, 
                {Key: "profile_pic", Value: "$user.profile_image"},
                {Key: "tournament_id", Value: "$tournament._id"},
                {Key: "tournament_title", Value: "$tournament.title"},
                {Key: "tournament_number", Value: "$tournament.number"}, 
            }}},
        }

        cursor, err := submissionCol.Aggregate(ctx, pipeline)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch feed"})
            return
        }
        defer cursor.Close(ctx)

        var results []bson.M
        if err = cursor.All(ctx, &results); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Error processing results"})
            return
        }

        hasMore := false
        if len(results) > limit {
            hasMore = true
            results = results[:limit]
        }

        c.JSON(http.StatusOK, gin.H{
            "feed":    results,
            "page":    page,
            "hasMore": hasMore,
        })
    }
}




func LikeToggle(client *mongo.Client)gin.HandlerFunc{
	return func(c *gin.Context){

		userIdHex:=c.GetString("user_id")

		if userIdHex==""{
			c.JSON(http.StatusUnauthorized,gin.H{"error":"Unauthorized"})
			return 
		}

		userId,_:=primitive.ObjectIDFromHex(userIdHex)


		submissionIdHex:=c.Param("id")

		submissionId,err:=primitive.ObjectIDFromHex(submissionIdHex)

		if err!=nil{
			c.JSON(http.StatusBadRequest,gin.H{"error":"Invalid submission id"})
			return 
		}

		ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

		defer cancel()


		likeCol:=database.OpenCollection("likes",client)


		var existing models.Like

		err = likeCol.FindOne(ctx, bson.M{
			"submission_id": submissionId,
			"user_id":       userId,
		}).Decode(&existing)

		if err == nil {

			// already likes so remopve on next call
			_, err = likeCol.DeleteOne(ctx, bson.M{
				"_id": existing.ID,
			})

			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unlike"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"message": "Unliked successfully",
				"liked":   false,
			})
			return
		}

		newLike := models.Like{
			ID:           primitive.NewObjectID(),
			SubmissionID: submissionId,
			UserId:       userId,
			CreatedAt:    time.Now(),
		}

		_, err = likeCol.InsertOne(ctx, newLike)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to like"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Liked successfully",
			"liked":   true,
		})

	}
}


func TrackView(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		userIdHex := c.GetString("user_id")
		if userIdHex == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		userId, err := primitive.ObjectIDFromHex(userIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
			return
		}

		submissionIdHex := c.Param("id")
		submissionId, err := primitive.ObjectIDFromHex(submissionIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid submission ID"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		viewCol := database.OpenCollection("submission_views", client)

		view := models.SubmissionView{
			ID:           primitive.NewObjectID(),
			SubmissionId: submissionId,
			UserId:       userId,
			ViewedAt:     time.Now(),
		}

		_, err = viewCol.InsertOne(ctx, view)
		if err != nil {

			if mongo.IsDuplicateKeyError(err) {
				c.JSON(http.StatusOK, gin.H{
					"message": "Already viewed",
				})
				return
			}

			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to track view",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "View recorded",
		})
	}
}

func GetSubmissionByID(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		submissionID, err := primitive.ObjectIDFromHex(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid submission ID"})
			return
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
		defer cancel()

		submissionCol := database.OpenCollection("submissions", client)

		opts := options.FindOne().SetProjection(bson.M{
			"title":     1,
			"media_url": 1,
		})

		var submission struct {
			Title    string `bson:"title" json:"title"`
			MediaURL string `bson:"media_url" json:"media_url"`
		}

		err = submissionCol.
			FindOne(ctx, bson.M{"_id": submissionID}, opts).
			Decode(&submission)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Submission not found"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"title":     submission.Title,
			"media_url": submission.MediaURL,
		})
	}
}



func GetFeaturedPost(client *mongo.Client)gin.HandlerFunc{
    return func(c *gin.Context){

       featurePcol:=database.OpenCollection("feature_posts",client) 

       ctx,cancel:=context.WithTimeout(context.Background(),5*time.Second)

       defer cancel()



       var post models.FetaurePost

       err:=featurePcol.FindOne(ctx,bson.M{"is_live":true}).Decode(&post)
if err != nil {
			if errors.Is(err, mongo.ErrNoDocuments) {
				c.JSON(http.StatusNotFound, gin.H{
					"message": "no featured post right now",
				})
				return
			}

			c.JSON(http.StatusInternalServerError, gin.H{
				"message": "failed to fetch featured post",
			})
			return
		}


       c.JSON(http.StatusOK,gin.H{
        "title":post.Title,
        "descreption":post.Descreption,
        "banner_url":post.Banner_Url,

       })
    }
}
