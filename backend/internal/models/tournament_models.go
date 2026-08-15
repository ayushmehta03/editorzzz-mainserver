package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)



const(
	TournamentCompleted="completed"
	TournamentActive="active"
	TournamentUpcoming="upcoming"
	TournamentJudging = "judging"
	TournamentVoting="voting"


)

type Tournament struct {
	ID primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`

	Title       string `bson:"title" json:"title"`
	Description string `bson:"description" json:"description"`
	Banner      string `bson:"banner,omitempty" json:"banner,omitempty"`
	Number            int     `bson:"number" json:"number"`

	Slug string `bson:"slug" json:"slug"`
	Type string `bson:"type" json:"type"`

	Label string `bson:"label,omitempty" json:"label,omitempty"`
	Cateogry string `bson:"cateogry,omitempty" json:"cateogry,omitempty"`

	StartTime time.Time `bson:"start_time" json:"start_time"`
	EndTime   time.Time `bson:"end_time" json:"end_time"`

	MaxParticipants int `bson:"max_participants" json:"max_participants"`
	CurrentCount    int `bson:"current_count" json:"current_count"`

	PrizePool  float64 `bson:"prize_pool" json:"prize_pool"`
	AssetsLink string  `bson:"assets_link" json:"assets_link"`

	JudgeEmail      string    `bson:"judge_email" json:"judge_email"`
	JudgeSlug       string    `bson:"judge_slug" json:"judge_slug"`
	JudgeSlugExpiry time.Time `bson:"judge_slug_expiry" json:"judge_slug_expiry"`
	 Skills []string `bson:"skills,omitempty" json:"skills,omitempty"`


	IsJudgingCompleted bool              `bson:"is_judging_completed,omitempty" json:"is_judging_completed,omitempty"`

	Status string `bson:"status" json:"status"`

	IsLeaderboardLive bool `bson:"is_leaderboard_live" json:"is_leaderboard_live"`

	ResultTime time.Time `bson:"result_time" json:"result_time"`

	CreatedBy primitive.ObjectID `bson:"created_by" json:"created_by"`

	VotingStartTime   time.Time          `bson:"voting_start_time" json:"voting_start_time"`
	VotingEndTime     time.Time          `bson:"voting_end_time" json:"voting_end_time"`


	CreatedAt time.Time `bson:"created_at" json:"created_at"`
	UpdatedAt time.Time `bson:"updated_at" json:"updated_at"`
}

type TournamentParticipant struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	TournamentID primitive.ObjectID `bson:"tournament_id" json:"tournament_id"`
	UserID       primitive.ObjectID `bson:"user_id" json:"user_id"`
	RegisteredAt time.Time          `bson:"registered_at" json:"registered_at"`
}

type Submission struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"_id"`
	TournamentID primitive.ObjectID `bson:"tournament_id"`
	UserID       primitive.ObjectID `bson:"user_id"`
		VotesCount   int                `bson:"votes_count"` 

	Title        string             `bson:"title"`

	Remark			string `bson:"remark,omitempty" json:"remark,omitempty"`
	MediaURL     string             `bson:"media_url"`
	MediaType    string             `bson:"media_type"`
	Points       float64            `bson:"points"`
	IsJudged     bool               `bson:"is_judged"`
	CreatedAt    time.Time          `bson:"created_at"`
}

type Report struct{
	ID primitive.ObjectID `bson:"_id,omitempty"`
	Reason string `bson:"reason" json:"reason"`
	Info string `bson:"info" json:"info"`
	Status string `bson:"status" json:"status"`
	TournamentId primitive.ObjectID `bson:"tournament_id"`
	ReporterId primitive.ObjectID `bson:"reporter_id"`
	RepotedId primitive.ObjectID  `bson:"repoted_id"`
	ReporterEmail string `bson:"reporter_email" json:"reporter_email"`
	SuspectUname string `bson:"suspect_name"`
	SubmissionId primitive.ObjectID `bson:"submission_id"`
	CreatedAt time.Time `bson:"created_at" json:"created_at"`
}


type Vote struct {
	ID           primitive.ObjectID `bson:"_id,omitempty"`
	TournamentID primitive.ObjectID `bson:"tournament_id"`
	SubmissionID primitive.ObjectID `bson:"submission_id"`
	UserID       primitive.ObjectID `bson:"user_id"`
	CreatedAt    time.Time          `bson:"created_at"`
}


