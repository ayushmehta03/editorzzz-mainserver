package routes

import (
	

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/controllers"
	// "github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)

func PublicRoutes(client *mongo.Client,router *gin.Engine){

	p:=router.Group("/api");
	p.GET("/active-tournaments",controllers.GetActiveTournament(client))
p.GET("/user/:id",controllers.GetUser(client))
	p.GET("/upcoming-tournaments",controllers.GetUpcomingTournaments(client))
		p.GET("/leaderboard/:id", controllers.GetLeaderboard(client))
		 p.GET("/vote/leaderboard/:id",controllers.GetVoteLeaderboard(client))
			p.GET("/tournament/:id",controllers.GetTournamentByID(client))

}
