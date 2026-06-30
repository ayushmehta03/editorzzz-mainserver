package routes

import (
	"strings"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/controllers"
	"github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)

func PublicRoutes(client *mongo.Client,router *gin.Engine){

	p:=router.Group("/api");
	p.GET("/active-tournaments",controllers.GetActiveTournament(client))

	p.GET("/upcoming-tournaments",controllers.GetUpcomingTournaments(client))
		p.GET("/leaderboard/:id", controllers.GetLeaderboard(client))
		 p.GET("/vote/leaderboard/:id",controllers.GetVoteLeaderboard(client))
			p.GET("/tournament/:id",controllers.GetTournamentByID(client))
p.GET("/user/:id", OptionalAuth(), controllers.GetUser(client))

}

func OptionalAuth() gin.HandlerFunc {
    return func(c *gin.Context) {
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.Next()
            return
        }

        tokenString := strings.TrimPrefix(authHeader, "Bearer ")
        claims, err := utils.VerifyToken(tokenString) // use whatever your existing validator is
        if err != nil {
            c.Next()
            return
        }

        c.Set("user_id", claims.UserID) 
        c.Next()
    }
}