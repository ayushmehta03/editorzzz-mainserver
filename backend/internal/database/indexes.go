package database

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func CreateIndexes(client *mongo.Client) {

	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	// Submissions Index
	submissionCol := OpenCollection("submissions", client)
	submissionCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "tournament_id", Value: 1},
		},
	})

	// Tournaments Status Index
	tournamentCol := OpenCollection("tournaments", client)
	tournamentCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "status", Value: 1},
		},
	})

	// Likes Compound Unique Index
likeCol := OpenCollection("likes", client)
likeCol.Indexes().CreateOne(ctx, mongo.IndexModel{
	Keys: bson.D{
		{Key: "submission_id", Value: 1},
		{Key: "user_id", Value: 1},
	},
	Options: options.Index().SetUnique(true),
})



	// Suggestions Index
	suggestionCol := OpenCollection("suggestions", client)
	suggestionCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "submission_id", Value: 1},
		},
	})

	// Views Compound Index
	viewCol := OpenCollection("submission_views", client)
	viewCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "submission_id", Value: 1},
			{Key: "user_id", Value: 1},
		},
	  Options: options.Index().SetUnique(true),

	})


	submissionCol.Indexes().CreateOne(ctx,mongo.IndexModel{
		Keys: bson.D{
			{Key:"tournament_id",Value: 1},
			{Key:"user_id",Value: 1},
			
		},
		Options: options.Index().SetUnique(true),
	})

	submissionCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "tournament_id", Value: 1},
			{Key: "points", Value: -1},
		},
	})



	voteCol:=OpenCollection("votes",client)

	voteCol.Indexes().CreateOne(ctx,mongo.IndexModel{
		Keys: bson.D{
			{Key:"tournament_id",Value: 1},
			{Key:"user_id",Value: 1},
		},

		Options: options.Index().SetUnique(true),
	})
}







