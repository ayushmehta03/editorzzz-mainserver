package controllers

import (
	"context"
	"fmt"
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

type AddSuggestionReq struct {
	Text string `json:"text" binding:"required"`
}

type AddSReplyReq struct {
	Text string `json:"text" binding:"required"`
}


func AddSuggestion(client *mongo.Client)gin.HandlerFunc{
	return func(c *gin.Context){

		userIdHex:=c.GetString("user_id")

		if  userIdHex==""{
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

		var req AddSuggestionReq

		if err:=c.ShouldBindJSON(&req);err!=nil{
			c.JSON(http.StatusBadRequest,gin.H{"error":err.Error()})
			return 

		}

		ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second)

		defer cancel()

		editorCol:=database.OpenCollection("editors",client)
		suggCol:=database.OpenCollection("suggestions",client)

		var editor models.User

		err=editorCol.FindOne(ctx,bson.M{"_id":userId}).Decode(&editor)

		if err!=nil{
			c.JSON(http.StatusNotFound,gin.H{"error":"User not fetched yet"})
			return 
		}

		suggestion:=models.Suggestion{
			ID: primitive.NewObjectID(),
			SubmissionID: submissionId,
			UserId: userId,
			UserName: editor.UserName,
			ProfileImage: editor.ProfileImage,
			Text: req.Text,
			CreatedAt: time.Now(),
		}


		_,err=suggCol.InsertOne(ctx,suggestion)

		if err!=nil{
			c.JSON(http.StatusInternalServerError,gin.H{"error":"Failed to add suggestion"})
			return 
		}

		c.JSON(http.StatusCreated, gin.H{
			"message": "Suggestion added",
			"suggestion": suggestion,
		})




		}



	}



	func GetSuggestions(client *mongo.Client)gin.HandlerFunc{
		return func(c *gin.Context){
			submissionIdHex:=c.Param("id")

			submissionId,err:=primitive.ObjectIDFromHex(submissionIdHex)

			if err!=nil{
				c.JSON(http.StatusBadRequest,gin.H{"error":"Invalid submission id"})
				return 
			}

			page:=1
			limit:=10

			if p:=c.Query("page");p!=""{
				fmt.Sscanf(p,"%d",&page)
			}

			if l := c.Query("limit"); l != "" {
			fmt.Sscanf(l, "%d", &limit)
		}

		skip := (page - 1) * limit

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		suggestionCol := database.OpenCollection("suggestions", client)



		opts := options.Find().
			SetSort(bson.D{{Key: "created_at", Value: -1}}).
			SetSkip(int64(skip)).
			SetLimit(int64(limit))

		cursor,err := suggestionCol.Find(ctx, bson.M{
			"submission_id": submissionId,
		}, opts)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch suggestions"})
			return
		}
		defer cursor.Close(ctx)

		var suggestions []models.Suggestion
		if err = cursor.All(ctx, &suggestions); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Decode error"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"page":        page,
			"limit":       limit,
			"suggestions": suggestions,
		})



		}
	}
	
func AddReply(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		userIdHex := c.GetString("user_id")
		if userIdHex == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Login to reply"})
			return
		}

		userId, err := primitive.ObjectIDFromHex(userIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user id"})
			return
		}

		suggestionIdHex := c.Param("id")
		suggestionId, err := primitive.ObjectIDFromHex(suggestionIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid suggestion id"})
			return
		}

		var req AddSReplyReq
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
			return
		}

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		editorCol := database.OpenCollection("editors", client)
		suggestionCol := database.OpenCollection("suggestions", client)
		replyCol := database.OpenCollection("suggestion_replies", client)

		// Ensure suggestion exists
		err = suggestionCol.FindOne(ctx, bson.M{
			"_id": suggestionId,
		}).Err()

		if err == mongo.ErrNoDocuments {
			c.JSON(http.StatusNotFound, gin.H{"error": "Suggestion not found"})
			return
		}

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify suggestion"})
			return
		}

		var editor models.User
		err = editorCol.FindOne(ctx, bson.M{
			"_id": userId,
		}).Decode(&editor)

		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		reply := models.Reply{
			ID:           primitive.NewObjectID(),
			SuggestionID: suggestionId,
			UserID:       editor.ID,
			UserName:     editor.UserName,
			ProfileImage: editor.ProfileImage,
			Text:         req.Text,
			CreatedAt:    time.Now(),
		}

		_, err = replyCol.InsertOne(ctx, reply)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to post reply"})
			return
		}

		result, err := suggestionCol.UpdateOne(
			ctx,
			bson.M{
				"_id": suggestionId,
			},
			bson.M{
				"$inc": bson.M{
					"reply_count": 1,
				},
			},
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to update reply count"})
			return
		}

		if result.MatchedCount == 0 {
			c.JSON(http.StatusNotFound, gin.H{"error": "Suggestion not found"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"message": "Reply posted successfully",
			"reply":   reply,
		})
	}
}

func GetReply(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {

		suggestionIdHex := c.Param("id")

		suggestionId, err := primitive.ObjectIDFromHex(suggestionIdHex)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid suggestion id"})
			return
		}

		page := 1
		limit := 10

		if p := c.Query("page"); p != "" {
			fmt.Sscanf(p, "%d", &page)
		}

		if l := c.Query("limit"); l != "" {
			fmt.Sscanf(l, "%d", &limit)
		}

		if page < 1 {
			page = 1
		}

		if limit < 1 {
			limit = 10
		}

		skip := (page - 1) * limit

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		replyCol := database.OpenCollection("suggestion_replies", client)

		opts := options.Find().
			SetSort(bson.D{{Key: "created_at", Value: -1}}).
			SetSkip(int64(skip)).
			SetLimit(int64(limit))

		cursor, err := replyCol.Find(
			ctx,
			bson.M{
				"suggestion_id": suggestionId,
			},
			opts,
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to fetch replies"})
			return
		}
		defer cursor.Close(ctx)

		var replies []models.Reply

		if err := cursor.All(ctx, &replies); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Decode error"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"page":    page,
			"limit":   limit,
			"replies": replies,
		})
	}
}