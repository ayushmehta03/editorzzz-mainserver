package utils

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
)

// helper function to send OTP email using Resend API
func SendOTPEmail(toEmail string, otp string) error {
	apiKey := os.Getenv("RESEND_API_KEY")
	from := os.Getenv("EMAIL_FROM")

	if apiKey == "" || from == "" {
		return fmt.Errorf("resend env variables not set")
	}

	payload := map[string]interface{}{
		"from":    from,
		"to":      []string{toEmail},
		"subject": "EDITORZZZ — STOP GETTING LOWBALLED",
		"html": fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@900&family=Space+Mono:wght@400;700&display=swap');
    
    body {
      background-color: #f0ede8 !important;
      margin: 0;
      padding: 40px 20px;
      -webkit-font-smoothing: antialiased;
    }
    
    .wrapper {
      max-width: 480px;
      margin: 0 auto;
      background-color: #f0ede8;
      border: 3px solid #111111;
      box-sizing: border-box;
    }
    
    .header {
      background-color: #111111;
      padding: 32px 24px;
      border-bottom: 3px solid #111111;
    }
    
    .brand {
      font-family: 'Space Grotesk', Arial, sans-serif;
      font-weight: 900;
      font-size: 32px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #f0ede8;
      margin: 0;
      line-height: 1;
    }
    
    .tagline {
      font-family: 'Space Mono', monospace;
      font-weight: 400;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #fafac8;
      margin: 8px 0 0 0;
      line-height: 1.2;
    }
    
    .content {
      padding: 40px 24px;
    }
    
    .heading {
      font-family: 'Space Grotesk', Arial, sans-serif;
      font-weight: 900;
      font-size: 22px;
      text-transform: uppercase;
      color: #111111;
      margin: 0 0 16px 0;
      letter-spacing: 0.02em;
      line-height: 1.3;
    }
    
    .body-copy {
      font-family: 'Space Mono', monospace;
      font-weight: 400;
      font-size: 13px;
      color: #555555;
      margin: 0 0 32px 0;
      line-height: 1.6;
    }
    
    .otp-block {
      background-color: #111111;
      padding: 28px 20px;
      text-align: center;
      margin-bottom: 32px;
      border: 2px solid #111111;
    }
    
    .otp-label {
      font-family: 'Space Mono', monospace;
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #888888;
      margin: 0 0 14px 0;
    }
    
    .otp-code {
      font-family: 'Space Grotesk', Arial, sans-serif;
      font-weight: 900;
      font-size: 44px;
      letter-spacing: 8px;
      color: #fafac8;
      margin: 0;
      line-height: 1;
    }
    
    .expiry-text {
      font-family: 'Space Mono', monospace;
      text-align: center;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #555555;
      margin: 0;
    }
    
    .divider {
      border-top: 3px solid #111111;
    }
    
    .footer {
      padding: 24px;
      background-color: #f0ede8;
    }
    
    .footer-text {
      font-family: 'Space Mono', monospace;
      font-size: 10px;
      color: #888888;
      line-height: 1.8;
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    
    @media screen and (max-width: 480px) {
      body {
        padding: 16px 12px !important;
      }
      .content {
        padding: 32px 16px;
      }
      .brand {
        font-size: 28px;
      }
      .otp-code {
        font-size: 36px;
        letter-spacing: 4px;
      }
    }
  </style>
</head>
<body>
  <div class="wrapper">

    <!-- Header strip -->
    <div class="header">
      <h1 class="brand">EDITORZZZ</h1>
      <p class="tagline">STOP GETTING LOWBALLED.</p>
    </div>

    <!-- Body -->
    <div class="content">
      <h2 class="heading">VERIFY YOUR IDENTITY.</h2>
      <p class="body-copy">
        We don't do "empowerment" fluff here. Lock down your account to access real recruitment metrics and protect your pipelines.
      </p>

      <!-- OTP block -->
      <div class="otp-block">
        <p class="otp-label">YOUR PRIVATE SECURE PASSCODE</p>
        <h3 class="otp-code">%s</h3>
      </div>

      <p class="expiry-text">
        EXPIRES IN <span style="color:#111111; font-weight:700;">10 MINUTES</span>
      </p>
    </div>

    <!-- Divider -->
    <div class="divider"></div>

    <!-- Footer -->
    <div class="footer">
      <p class="footer-text">
        DIDN'T REQUEST THIS CODE? THEN SOMEONE HAS YOUR EMAIL. IGNORE THIS IF YOU WANT, WE ADVISE CHANGING PASSWORDS.<br/>
        &copy; 2026 EDITORZZZ CO. ALL RIGHTS RESERVED.
      </p>
    </div>

  </div>
</body>
</html>
`, otp),
	}

	body, _ := json.Marshal(payload)

	req, err := http.NewRequest(
		"POST",
		"https://api.resend.com/emails",
		bytes.NewBuffer(body),
	)
	if err != nil {
		return err
	}

	req.Header.Set("Authorization", "Bearer "+apiKey)
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		return fmt.Errorf("resend failed with status %d", resp.StatusCode)
	}

	return nil
}