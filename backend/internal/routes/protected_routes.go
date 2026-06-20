package routes

import (
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/controllers"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/middleware"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)

func ProtectedRoutes(router *gin.Engine,client *mongo.Client){

	p:=router.Group("/api")
	p.Use(middleware.AuthMiddleWare())

	p.POST("/contest/register/:id", controllers.RegisterTournament(client))
	p.GET("/get-featurepost",controllers.GetFeaturedPost(client))
	p.POST("/submit/:id", controllers.SumbitDesign(client))

	p.POST("/submissions/:id/like", controllers.LikeToggle(client))
	p.POST("/submissions/:id/suggestions", controllers.AddSuggestion(client))
	p.GET("/submissions/:id/suggestions", controllers.GetSuggestions(client)) 
	p.POST("/submissions/:id/view", controllers.TrackView(client))

	p.GET("/user/:id", controllers.GetUser(client))
	p.GET("/me", controllers.GetMe(client))
	p.PUT("/profile/update", controllers.UpdateProfile(client))
  p.GET("/profile/posts", controllers.GetMyPosts(client))
//	p.PUT("/update/info",controllers.AddInfo(client))
p.GET("/feed", controllers.GetFeed(client))
p.POST("/report/:id",controllers.ReportPost(client))
	p.GET("/leaderboard/:id", controllers.GetLeaderboard(client))
	p.GET("/live-voting-contest", controllers.GetActiveVotingTournament(client))

	p.GET("/submission/:id", controllers.GetSubmissionByID(client))
 p.GET("/my-tournaments",controllers.GetMyTournament(client))

	p.GET("/active-tournaments",controllers.GetActiveTournament(client))

	p.GET("/upcoming-tournaments",controllers.GetUpcomingTournaments(client))
p.GET("/submission_state/:id",controllers.TrackSubmissionState(client))
	p.GET("/tournament/:id",controllers.GetTournamentByID(client))
	p.GET("vote/contest/:slug",controllers.GetVotingTournamentBySlug(client))
p.POST("/vote/:tournament_id/:submission_id", controllers.CastVote(client))
 p.GET("/vote/leaderboard/:id",controllers.GetVoteLeaderboard(client))
// Change your router definition to match your frontend function structure:
 p.GET("/vote/submissions/:tournament_id", controllers.GetVote(client))

 p.PATCH("/tournaments/:id/submissions/media", controllers.UpdateSubmissionMediaByTournament(client))
}