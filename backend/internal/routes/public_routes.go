package routes

import (
	"os"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/controllers"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/middleware"

	// "github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)




func PublicRoutes(client *mongo.Client, router *gin.Engine) {
	jwtSecret := os.Getenv("JWT_SECRET")
	p := router.Group("/api")
	p.Use(middleware.OptionalAuth(jwtSecret))
	p.GET("/active-tournaments", controllers.GetActiveAndUpcomingTournaments(client))
	p.GET("/user/:id", controllers.GetUser(client))
	p.GET("/completed-tournaments",controllers.GetCompletedTournaments(client))
	p.GET("/leaderboard/:id", controllers.GetLeaderboard(client))
	p.GET("/vote/leaderboard/:id", controllers.GetVoteLeaderboard(client))
	p.GET("/tournament/:id", controllers.GetTournamentByID(client))
}