package controllers

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/database"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/robfig/cron/v3"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type SubmitRequest struct {
	Title     string `json:"title" binding:"required"`
	MediaURL  string `json:"media_url" binding:"required"`
}

func RegisterTournament(client *mongo.Client) gin.HandlerFunc {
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

		tournamentIdHex := c.Param("id")
		tournamentId, err := primitive.ObjectIDFromHex(tournamentIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament id"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		tournamentCol := database.OpenCollection("tournaments", client)
		participantCol := database.OpenCollection("participants", client)
		editorCol := database.OpenCollection("editors", client)

		var editor models.User
		err = editorCol.FindOne(ctx, bson.M{"_id": userId}).Decode(&editor)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Unable to fetch user"})
			return
		}

		if editor.Ban {
			c.JSON(http.StatusLocked, gin.H{"error": "You are banned"})
			return
		}

		for _, tid := range editor.RegisteredTournaments {
			if tid == tournamentId {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Already registered"})
				return
			}
		}

		var tournament models.Tournament
		err = tournamentCol.FindOne(ctx, bson.M{"_id": tournamentId}).Decode(&tournament)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Tournament not found"})
			return
		}

		if tournament.Status != "active" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Tournament not active"})
			return
		}

		if tournament.CurrentCount >= tournament.MaxParticipants {
			c.JSON(http.StatusForbidden, gin.H{"error": "Tournament full"})
			return
		}

		participant := models.TournamentParticipant{
			ID:           primitive.NewObjectID(),
			TournamentID: tournamentId,
			UserID:       userId,
			RegisteredAt: time.Now(),
		}

		_, err = participantCol.InsertOne(ctx, participant)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Registration failed"})
			return
		}

		_, err = tournamentCol.UpdateOne(
			ctx,
			bson.M{"_id": tournamentId},
			bson.M{"$inc": bson.M{"current_count": 1}},
		)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update count"})
			return
		}

		_, err = editorCol.UpdateOne(
			ctx,
			bson.M{"_id": userId},
			bson.M{
				"$addToSet": bson.M{
					"registered_tournaments": tournamentId,
				},
			},
		)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Registered successfully",
		})
	}
}


func SumbitDesign(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		userIdHex := c.GetString("user_id")
		if userIdHex == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		userId, _ := primitive.ObjectIDFromHex(userIdHex)

		tournamentIDHex := c.Param("id")
		tournamentId, err := primitive.ObjectIDFromHex(tournamentIDHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
			return
		}

		var req SubmitRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		

		if req.MediaURL == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Media URL required"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		tournamentCol := database.OpenCollection("tournaments", client)
		participantCol := database.OpenCollection("participants", client)
		submissionCol := database.OpenCollection("submissions", client)

		var tournament models.Tournament
		err = tournamentCol.FindOne(ctx, bson.M{
			"_id": tournamentId,
		}).Decode(&tournament)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Tournament not found"})
			return
		}

		if tournament.Status != "active" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Tournament not active"})
			return
		}

		count, _ := participantCol.CountDocuments(ctx, bson.M{
			"tournament_id": tournamentId,
			"user_id":       userId,
		})

		if count == 0 {
			c.JSON(http.StatusForbidden, gin.H{"error": "You are not registered"})
			return
		}

		existingCount, _ := submissionCol.CountDocuments(ctx, bson.M{
			"tournament_id": tournamentId,
			"user_id":       userId,
		})

		if existingCount > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "You have already submitted",
			})
			return
		}

		submission := models.Submission{
			ID:           primitive.NewObjectID(),
			TournamentID: tournamentId,
			UserID:       userId,
			Title:        req.Title,
			MediaURL:     req.MediaURL,
			Points:       0,
			IsJudged:     false,
			CreatedAt:    time.Now(),
		}

		_, err = submissionCol.InsertOne(ctx, submission)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to save submission",
			})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"message": "Submission successful",
		})
	}
}


	func GetCompletedTournaments(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        
        ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
        defer cancel()

        collection := database.OpenCollection("tournaments", client)

        now := time.Now().UTC()

        filter := bson.M{
            "end_time": bson.M{"$lt": now}, 
        }

        opts := options.Find().SetSort(bson.D{{Key: "end_time", Value: -1}})

        cursor, err := collection.Find(ctx, filter, opts)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tournaments"})
            return
        }
        defer cursor.Close(ctx)

        var tournaments []models.Tournament
        if err = cursor.All(ctx, &tournaments); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode tournaments"})
            return
        }

        if tournaments == nil {
            tournaments = []models.Tournament{}
        }

        c.JSON(http.StatusOK, gin.H{
            "tournaments": tournaments,
            "server_time": now, 
        })
    }
}



func GetActiveAndUpcomingTournaments(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
        defer cancel()

        collection := database.OpenCollection("tournaments", client)

        now := time.Now().UTC()

        filter := bson.M{
            "end_time": bson.M{"$gt": now}, 
        }

        opts := options.Find().SetSort(bson.D{{Key: "end_time", Value: 1}})

        cursor, err := collection.Find(ctx, filter, opts)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tournaments"})
            return
        }
        defer cursor.Close(ctx)

        var tournaments []models.Tournament
        if err = cursor.All(ctx, &tournaments); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode tournaments"})
            return
        }

        if tournaments == nil {
            tournaments = []models.Tournament{}
        }

        c.JSON(http.StatusOK, gin.H{
            "tournaments": tournaments,
            "server_time": now, 
        })
    }
}





func GetLeaderboard(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        tournamentID, err := primitive.ObjectIDFromHex(c.Param("id"))
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
            return
        }

        ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
        defer cancel()

        tournamentCol := database.OpenCollection("tournaments", client)
        participantCol := database.OpenCollection("participants", client)

        var tournament models.Tournament
        if err := tournamentCol.FindOne(ctx, bson.M{"_id": tournamentID}).Decode(&tournament); err != nil {
            c.JSON(http.StatusNotFound, gin.H{"error": "Tournament not found"})
            return
        }

        pipeline := mongo.Pipeline{
            {{Key: "$match", Value: bson.M{"tournament_id": tournamentID}}},

            {{Key: "$lookup", Value: bson.M{
                "from":         "editors",
                "localField":   "user_id",
                "foreignField": "_id",
                "as":           "user",
            }}},
            {{Key: "$unwind", Value: "$user"}},

            {{Key: "$lookup", Value: bson.M{
                "from": "submissions",
                "let":  bson.M{"uid": "$user_id", "tid": "$tournament_id"},
                "pipeline": mongo.Pipeline{
                    {{Key: "$match", Value: bson.M{
                        "$expr": bson.M{
                            "$and": bson.A{
                                bson.M{"$eq": bson.A{"$user_id", "$$uid"}},
                                bson.M{"$eq": bson.A{"$tournament_id", "$$tid"}},
                            },
                        },
                    }}},
                },
                "as": "submission",
            }}},

            {{Key: "$project", Value: bson.M{
                "username":      "$user.username",
                "profile_image": "$user.profile_image",
                "user_id":       "$user_id",
                
                "points": bson.M{
                    "$cond": bson.A{
                        tournament.IsLeaderboardLive,
                        bson.M{"$ifNull": bson.A{
                            bson.M{"$arrayElemAt": bson.A{"$submission.points", 0}},
                            0,
                        }},
                        0,
                    },
                },
                "remark": bson.M{
                    "$cond": bson.A{
                        tournament.IsLeaderboardLive,
                        bson.M{"$ifNull": bson.A{
                            bson.M{"$arrayElemAt": bson.A{"$submission.remark", 0}},
                            "",
                        }},
                        "",
                    },
                },
                "has_submitted": bson.M{"$gt": bson.A{bson.M{"$size": "$submission"}, 0}},
            }}},

            {{Key: "$sort", Value: bson.M{"points": -1}}},
        }

        cursor, err := participantCol.Aggregate(ctx, pipeline)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to aggregate leaderboard"})
            return
        }

        results := []bson.M{}
        if err = cursor.All(ctx, &results); err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode results"})
            return
        }

        var lastPoints float64 = -1
        rank := 0
        for i := range results {
            pts := 0.0
            if p, ok := results[i]["points"].(int32); ok {
                pts = float64(p)
            } else if p, ok := results[i]["points"].(int64); ok {
                pts = float64(p)
            } else if p, ok := results[i]["points"].(float64); ok {
                pts = p
            }

            if pts != lastPoints {
                rank = i + 1
                lastPoints = pts
            }
            results[i]["rank"] = rank
        }

        c.JSON(http.StatusOK, gin.H{
            "tournament_title": tournament.Title,
			"is_judging_completed":tournament.IsJudgingCompleted,
			"result_time":tournament.ResultTime,
            "is_live":          tournament.IsLeaderboardLive,
            "leaderboard":      results,
        })
    }
}


func GetTournamentByID(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		tournamentID, err := primitive.ObjectIDFromHex(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Invalid tournament ID",
			})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		tournamentCol := database.OpenCollection("tournaments", client)

		filter := bson.M{
			"_id": tournamentID,
		}

		projection := bson.M{
			"title":            1,
			"description":      1,
			"banner":       1,
			"start_time":       1,
			"end_time":         1,
			"max_participants": 1,
			"current_count":    1,
			"assets_link":      1,
			"type":             1,
			"slug":              1,
			"status":           1,
			"label":             1,
			"cateogry":          1,

		}

		opts := options.FindOne().SetProjection(projection)

		var tournament models.Tournament

		err = tournamentCol.FindOne(ctx, filter, opts).Decode(&tournament)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{
				"error": "Tournament not found",
			})
			return
		}

		fmt.Println(tournament.Slug)

		c.JSON(http.StatusOK, gin.H{
			"_id":              tournament.ID,
			"title":            tournament.Title,
			"type":				tournament.Type,
			"slug":              tournament.Slug,
			"description":      tournament.Description,
			"banner":           tournament.Banner,
			"start_time":       tournament.StartTime,
			"end_time":         tournament.EndTime,
			"max_participants": tournament.MaxParticipants,
			"current_count":    tournament.CurrentCount,
			"assets_link":      tournament.AssetsLink,
			"status":           tournament.Status,
			"label":tournament.Label,
			"cateogry":         tournament.Cateogry,

		})
	}
}

// updating the status of tournament with check in every 1 minute 
func UpdateTournamentStatuses(client *mongo.Client) {
    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()

    collection := database.OpenCollection("tournaments", client)
    now := time.Now()

    collection.UpdateMany(ctx, 
        bson.M{"status": models.TournamentUpcoming, "start_time": bson.M{"$lte": now}},
        bson.M{"$set": bson.M{"status": models.TournamentActive}},
    )

    collection.UpdateMany(ctx,
        bson.M{
            "type":   "judge_based", 
            "status": models.TournamentActive,
            "end_time": bson.M{"$lte": now},
        },
        bson.M{"$set": bson.M{"status": models.TournamentJudging}},
    )

    collection.UpdateMany(ctx,
        bson.M{
            "type":     "vote_based",
            "status":   models.TournamentActive,
            "end_time": bson.M{"$lte": now},
        },
        bson.M{"$set": bson.M{"status": models.TournamentVoting}},
    )

    collection.UpdateMany(ctx,
        bson.M{
            "type":            "vote_based",
            "status":          models.TournamentVoting,
            "voting_end_time": bson.M{"$lte": now},
        },
        bson.M{"$set": bson.M{"status": models.TournamentCompleted, "is_leaderboard_live": true}},
    )
}

func StartTournamentCron(client *mongo.Client) {
	c := cron.New()
	

	c.AddFunc("@every 1m", func() {
		UpdateTournamentStatuses(client)
	})

	c.Start()
}


// report api for the submissions 

func ReportPost(client *mongo.Client)gin.HandlerFunc{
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
		reportscol:=database.OpenCollection("reports",client)

		postIdHex:=c.Param("id")

		postId,err:=primitive.ObjectIDFromHex(postIdHex)


		if err!=nil{
			c.JSON(http.StatusBadRequest,gin.H{"error":"Invalid post id"})
			return 

		}

		reporterMail:=c.GetString("email");
	 if reporterMail ==""{
		reporterMail="anonymous"
	 }

		submissionCol:=database.OpenCollection("submissions",client)

		var submission models.Submission

		ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

		defer cancel()

		err=submissionCol.FindOne(ctx,bson.M{"_id":postId}).Decode(&submission)


		if err!=nil{
			c.JSON(http.StatusNotFound,gin.H{"error":"Unable to report this post"})
			return 
		}

		editorCol:=database.OpenCollection("editors",client)

		var editor models.User

		err=editorCol.FindOne(ctx,bson.M{"_id":submission.UserID}).Decode(&editor);

		if err!=nil{
			c.JSON(http.StatusNotFound,gin.H{"error":"Unable to report this post now"})
			return 
		}
		filters:=bson.M{
			"reporter_id":userId,
			"repoted_id":editor.ID,
		 }


		count,_:=reportscol.CountDocuments(ctx,filters)

		if count>0{
			c.JSON(http.StatusConflict,gin.H{"message":"Report already registered"})
			return 
		}

		var req struct{
			Reason string `json:"reason"`
			Info string `json:"info"`
		}

		if err=c.ShouldBindJSON(&req);err!=nil{
			c.JSON(http.StatusInternalServerError,gin.H{"error":"Invalid input data"})
			return 
		}




		 currReport:=models.Report{
			ID: primitive.NewObjectID(),
			ReporterId: userId,
			RepotedId: editor.ID,
			SuspectUname: editor.UserName,
			SubmissionId: submission.ID,
			TournamentId: submission.TournamentID,
			Reason: req.Reason,
			Info: req.Info,
			Status: "pending",
			ReporterEmail: reporterMail,
			CreatedAt: time.Now(),

		 } 



		 _,err=reportscol.InsertOne(ctx,currReport)

		 if err!=nil{
			c.JSON(http.StatusBadRequest,gin.H{"error":"Unable to report now"})
			return 
		 }

		 c.JSON(http.StatusOK,gin.H{"message":"Report successfully registered"})



	}
}


// get user tournament only
func GetMyTournament(client *mongo.Client) gin.HandlerFunc {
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

		participantCol := database.OpenCollection("participants", client)

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		pipeline := mongo.Pipeline{

			{{Key: "$match", Value: bson.M{
				"user_id": userId,
			}}},

			{{Key: "$lookup", Value: bson.M{
				"from": "tournaments",
				"localField": "tournament_id",
				"foreignField": "_id",
				"as": "tournament",
			}}},

			{{Key: "$unwind", Value: "$tournament"}},

			

			{{Key: "$sort", Value: bson.M{
				"tournament.end_time": -1,
			}}},
		}

		cursor, err := participantCol.Aggregate(ctx, pipeline)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tournaments"})
			return
		}

		defer cursor.Close(ctx)

		var results []bson.M

		if err = cursor.All(ctx, &results); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode tournaments"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"tournaments": results,
		})
	}
}

func GetVoteLeaderboard(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		tournamentID, err := primitive.ObjectIDFromHex(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		tournamentCol := database.OpenCollection("tournaments", client)
		submissionCol := database.OpenCollection("submissions", client)
	//	userCol := database.OpenCollection("editors", client)

		var tournament models.Tournament
		if err := tournamentCol.FindOne(ctx, bson.M{"_id": tournamentID}).Decode(&tournament); err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Tournament not found"})
			return
		}

		pipeline := mongo.Pipeline{

			{{Key: "$match", Value: bson.M{
				"tournament_id": tournamentID,
			}}},

			{{Key: "$group", Value: bson.M{
				"_id": "$user_id",
				"total_votes": bson.M{"$sum": "$votes_count"},
			}}},

			{{Key: "$lookup", Value: bson.M{
				"from":         "editors",
				"localField":   "_id",
				"foreignField": "_id",
				"as":           "user",
			}}},

			{{Key: "$unwind", Value: "$user"}},

			{{Key: "$project", Value: bson.M{
				"user_id": "$_id",
				"username": "$user.username",

				"votes": bson.M{
					"$cond": bson.A{
						tournament.IsLeaderboardLive,
						"$total_votes",
						0,
					},
				},

				"score": bson.M{
					"$cond": bson.A{
						tournament.IsLeaderboardLive,
						"$total_votes", 
						0,
					},
				},
			}}},

			{{Key: "$sort", Value: bson.M{"votes": -1}}},
		}

		cursor, err := submissionCol.Aggregate(ctx, pipeline)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to build leaderboard"})
			return
		}

		var results []bson.M
		if err := cursor.All(ctx, &results); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Decode error"})
			return
		}

		var lastVotes int64 = -1
		rank := 0

		for i := range results {

			votes := int64(0)

			switch v := results[i]["votes"].(type) {
			case int32:
				votes = int64(v)
			case int64:
				votes = v
			case float64:
				votes = int64(v)
			}

			if votes != lastVotes {
				rank = i + 1
				lastVotes = votes
			}

			results[i]["rank"] = rank
		}

		c.JSON(http.StatusOK, gin.H{
			"tournament_title": tournament.Title,
			"is_live":          tournament.IsLeaderboardLive,
			"leaderboard":      results,
		})
	}
}

func TrackSubmissionState(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        userIdHex := c.GetString("user_id")
		fmt.Println(userIdHex)
        if userIdHex == "" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
            return
        }

		userId,err:=primitive.ObjectIDFromHex(userIdHex)

		if err!=nil{
			c.JSON(http.StatusBadRequest,gin.H{"error":"Invalid user id"})
			return 
		}

		fmt.Println(userId)

        tournamentID, err := primitive.ObjectIDFromHex(c.Param("id"))
		fmt.Println(tournamentID)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{
                "error": "Invalid tournament ID",
            })
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        submissionsCol := database.OpenCollection("submissions", client)

        filter := bson.M{
            "tournament_id": tournamentID,
            "user_id":       userId, 
        }

        var submission struct {
            MediaURL string `bson:"media_url" json:"media_url"`
        }

        err = submissionsCol.FindOne(ctx, filter).Decode(&submission)
        if err != nil {
            if err == mongo.ErrNoDocuments {
                c.JSON(http.StatusOK, gin.H{
                    "is_submitted": false,
                    "media_url":    "",
                })
                return
            }
            
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Database lookup error"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "is_submitted": true,
            "media_url":    submission.MediaURL,
        })
    }
}

func UpdateSubmissionMediaByTournament(client *mongo.Client) gin.HandlerFunc {
    return func(c *gin.Context) {
        userIdHex := c.GetString("user_id")

		userId,err:=primitive.ObjectIDFromHex(userIdHex)

		if err!=nil{
c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
            return
		
		}
        
        tournamentID, err := primitive.ObjectIDFromHex(c.Param("id"))
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tournament ID"})
            return
        }

        var requestBody struct {
            NewMediaURL string `json:"new_media_url" binding:"required,url"`
        }
        if err := c.ShouldBindJSON(&requestBody); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid body"})
            return
        }

        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()

        submissionsCol := database.OpenCollection("submissions", client)

        filter := bson.M{
            "tournament_id": tournamentID,
            "user_id":       userId,
        }

        update := bson.M{
            "$set": bson.M{
                "media_url":  requestBody.NewMediaURL,
                "updated_at": time.Now(),
            },
        }

        _, err = submissionsCol.UpdateOne(ctx, filter, update)

		if err!=nil{
			c.JSON(http.StatusInternalServerError,gin.H{"error":"Unable to update the submission"})
			return
		}

		c.JSON(http.StatusOK,gin.H{"message":"Submission updated successfully"})


    }
}