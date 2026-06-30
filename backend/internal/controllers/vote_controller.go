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
	"go.mongodb.org/mongo-driver/mongo/options"
)


// user vote api
func CastVote(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		tournamentIdHex := c.Param("tournament_id")
		submissionIdHex := c.Param("submission_id")
		userIdHex := c.GetString("user_id")

		tournamentId, err := primitive.ObjectIDFromHex(tournamentIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid contest id"})
			return
		}

		submissionId, err := primitive.ObjectIDFromHex(submissionIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid submission id"})
			return
		}

		userId, err := primitive.ObjectIDFromHex(userIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		tournamentCol := database.OpenCollection("tournaments", client)
		voteCol := database.OpenCollection("votes", client)

		var tournament models.Tournament

		err = tournamentCol.FindOne(ctx, bson.M{"_id": tournamentId}).Decode(&tournament)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Unable to get tournament info"})
			return
		}

		now := time.Now()

		if now.Before(tournament.VotingStartTime) || now.After(tournament.VotingEndTime) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Voting not active"})
			return
		}

		filter := bson.M{
			"tournament_id": tournamentId,
			"user_id":       userId,
		}

		update := bson.M{
			"$set": bson.M{
				"submission_id": submissionId,
				"created_at":    time.Now(), 
			},
		}

		opts := options.Update().SetUpsert(true)

		result, err := voteCol.UpdateOne(ctx, filter, update, opts)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Vote failed"})
			return
		}

		if result.UpsertedCount > 0 {
			c.JSON(http.StatusOK, gin.H{
				"message": "Vote submitted successfully",
			})
		} else {
			c.JSON(http.StatusOK, gin.H{
				"message": "Vote updated successfully",
			})
		}
	}
}

// fetch the contest whose voting is live 


func GetActiveVotingTournament(client *mongo.Client)gin.HandlerFunc{
	return func(c *gin.Context){
		ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

		defer cancel()

		tournamentCol:=database.OpenCollection("tournaments",client)

		now:=time.Now()
		filter := bson.M{
			"voting_start_time": bson.M{"$lte": now},
			"voting_end_time":   bson.M{"$gte": now},
			"type":              "vote_based", 
		}

		cursor,err:=tournamentCol.Find(ctx,filter)

if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tournaments"})
			return
		}

		var tournaments []models.Tournament

		if err := cursor.All(ctx, &tournaments); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse tournaments"})
			return
		}

		c.JSON(http.StatusOK, tournaments)
		
	}
}


func GetVotingTournamentBySlug(client *mongo.Client)gin.HandlerFunc{
	return func(c *gin.Context){

		slug:=c.Param("slug")

		ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

		defer cancel()

tournamentCol:=database.OpenCollection("tournaments",client)

submissionCol:=database.OpenCollection("submissions",client)

		var tournament models.Tournament


		err:=tournamentCol.FindOne(ctx,bson.M{
			"slug":slug,
		}).Decode(&tournament)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Tournament not found"})
			return
		}

		count, _ := submissionCol.CountDocuments(ctx, bson.M{
			"tournament_id": tournament.ID,
		})

		c.JSON(http.StatusOK, gin.H{
			"id":                 tournament.ID.Hex(),
			"title":              tournament.Title,
			"description":        tournament.Description,
			"banner":             tournament.Banner,
			"voting_start_time":  tournament.VotingStartTime,
			"voting_end_time":    tournament.VotingEndTime,
			"total_submissions":  count,
		})}

	}
func GetVote(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        tournamentIdHex := c.Param("tournament_id")
        userIdHex := c.GetString("user_id") 

        tournamentId, err := primitive.ObjectIDFromHex(tournamentIdHex)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
            return
        }

        var userId primitive.ObjectID
        if userIdHex != "" {
            userId, _ = primitive.ObjectIDFromHex(userIdHex)
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        submissionCol := database.OpenCollection("submissions", client)

        pipeline := mongo.Pipeline{
            {{Key: "$match", Value: bson.M{"tournament_id": tournamentId}}},

            {{Key: "$lookup", Value: bson.M{
                "from":         "votes",
                "localField":   "_id",
                "foreignField": "submission_id",
                "as":           "all_votes",
            }}},

            {{Key: "$lookup", Value: bson.M{
                "from": "votes",
                "let":  bson.M{"sub_id": "$_id"},
                "pipeline": mongo.Pipeline{
                    {{Key: "$match", Value: bson.M{
                        "$expr": bson.M{
                            "$and": bson.A{
                                bson.M{"$eq": bson.A{"$submission_id", "$$sub_id"}},
                                bson.M{"$eq": bson.A{"$user_id", userId}},
                            },
                        },
                    }}},
                },
                "as": "user_vote",
            }}},

            {{Key: "$lookup", Value: bson.M{
                "from":         "editors",
                "localField":   "user_id", 
                "foreignField": "_id",     
                "as":           "creator_profile",
            }}},

            {{Key: "$project", Value: bson.M{
                "id":        "$_id",
                "title":     "$title",
                "media_url": "$media_url",
                "votes":     bson.M{"$size": "$all_votes"}, 
                "is_voted": bson.M{
                    "$gt": bson.A{bson.M{"$size": "$user_vote"}, 0}, 
                },
                "username": bson.M{"$arrayElemAt": bson.A{"$creator_profile.username", 0}},
                "avatar":   bson.M{"$arrayElemAt": bson.A{"$creator_profile.profile_image", 0}},
            }}},

            {{Key: "$sort", Value: bson.M{"votes": -1}}},
        }

        cursor, err := submissionCol.Aggregate(ctx, pipeline)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load submissions"})
            return
        }
        defer cursor.Close(ctx)

        var results []bson.M
        if err = cursor.All(ctx, &results); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse data"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "data": results,
        })
    }
}
