package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)




type Like struct{
	ID primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	SubmissionID primitive.ObjectID `bson:"submission_id" json:"submission_id"`
	UserId primitive.ObjectID `bson:"user_id" json:"user_id"`
	CreatedAt time.Time `bson:"created_at" json:"created_at"`
}

type Suggestion struct{
	ID primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	SubmissionID primitive.ObjectID `bson:"submission_id" json:"submission_id"`
	UserId primitive.ObjectID `bson:"user_id" json:"user_id"`


	// for fast rendering purpose will save username and pfpimage

	UserName string `bson:"username" json:"username"`
	ProfileImage string `bson:"profile_image" json:"profile_image"`

	Text string `bson:"text" json:"text"`
	CreatedAt time.Time `bson:"created_at" json:"created_at"`
	  ReplyCount   int64              `bson:"reply_count" json:"reply_count"`

}


type Reply struct{
	ID primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	SuggestionID primitive.ObjectID `bson:"suggestion_id" json:"suggestion_id"` 
	UserID       primitive.ObjectID `bson:"user_id" json:"user_id"`
	UserName     string `bson:"username" json:"username"`
	ProfileImage string `bson:"profile_image" json:"profile_image"`

	Text      string    `bson:"text" json:"text"`
	CreatedAt time.Time `bson:"created_at" json:"created_at"`

}

type SubmissionView struct{
	ID primitive.ObjectID `bson:"_id,omitempty"`
	SubmissionId primitive.ObjectID `bson:"submission_id"`
	UserId primitive.ObjectID `bson:"user_id"`
	ViewedAt time.Time `bson:"viewed_at"`
}




type FetaurePost struct{
	Id  primitive.ObjectID `bson:"_id" json:"_id"`
	Banner_Url string       `bson:"banner_url" json:"banner_url"`
	Title string 			`bson:"title" json:"title"`
	IsLive bool 			`bson:"is_live" json:"is_live"`
	Descreption string 			`bson:"descreption" json:"descreption"`
	CreatedAt time.Time `bson:"created_at" json:"created_at"`
	UpdatedAt time.Time `bson:"updated_at" json:"updated_at"`
	

}
