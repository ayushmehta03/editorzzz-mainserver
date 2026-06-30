package middleware

import (
	"net/http"
	"strings"

	"github.com/ayushmehta03/editorz-userRepo/backend/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)


func AuthMiddleWare()gin.HandlerFunc{
	return func(c *gin.Context){

		// get the header 

		authHeader:=c.GetHeader("Authorization")


		// if it is missing will abort 

		if authHeader==""{
			c.JSON(http.StatusUnauthorized,gin.H{"error":"Authorization header missing"})
			c.Abort()
			return 
		}

		// validity check of the header and token verification

		parts:=strings.SplitN(authHeader," ",2)

		if len(parts)!=2 || parts[0]!="Bearer"{
			c.JSON(http.StatusUnauthorized,gin.H{"error":"Invalid authorzation header"})
			c.Abort()
			return 
		}

		tokenString:=parts[1]

		claims,err:=utils.VerifyToken(tokenString)

		if err!=nil{
			c.JSON(http.StatusUnauthorized,gin.H{"error":"Invalid or expired token"})
			c.Abort()
			return 
		}

		c.Set("user_id",claims.UserID)
		c.Set("username",claims.Username)
		c.Set("role",claims.Role)


		// if all satisfied allow to visit the page 
		
		c.Next()


	}
}



func OptionalAuth(jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			c.Next()
			return
		}

		tokenString := strings.TrimPrefix(authHeader, "Bearer ")

		token, err := jwt.Parse(tokenString, func(t *jwt.Token) (interface{}, error) {
			return []byte(jwtSecret), nil
		})
		if err != nil || !token.Valid {
			// Invalid/expired token — don't fail, just proceed anonymously.
			c.Next()
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			c.Next()
			return
		}

		// Adjust claim key to match whatever RequireAuth uses (e.g. "user_id", "sub", "id")
		if uid, ok := claims["user_id"].(string); ok && uid != "" {
			c.Set("user_id", uid)
		}

		c.Next()
	}
}