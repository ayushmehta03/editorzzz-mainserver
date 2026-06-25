'use client';

import React from 'react';

export default function AndroidDownload() {
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
          
          .page-wrapper {
            background: #f0ede8; 
            font-family: 'Space Mono', monospace; 
            min-height: 100vh; 
            display: flex; 
            flex-direction: column; 
            align-items: center; 
            justify-content: center; 
            padding: 24px 24px 80px;
          }
          
          @keyframes ticker { 
            0% { transform: translateX(0); } 
            100% { transform: translateX(-50%); } 
          }
          
          @keyframes pulse { 
            0%, 100% { box-shadow: 0 0 0 0 rgba(17,17,17,0.4); } 
            60% { box-shadow: 0 0 0 12px rgba(17,17,17,0); } 
          }
          
          .cta-btn { 
            animation: pulse 2.2s infinite; 
            transition: background 0.15s, color 0.15s; 
          }
          
          .cta-btn:hover { 
            background: #f0ede8 !important; 
            color: #111 !important; 
            animation: none; 
          }
          
          .cta-btn:active { 
            transform: translate(2px, 2px); 
            animation: none; 
          }
          
          .ticker-container { 
            position: fixed; 
            bottom: 0; 
            left: 0; 
            right: 0; 
            background: #111; 
            overflow: hidden; 
            padding: 7px 0; 
            border-top: 3px solid #111; 
          }
          
          .ticker-track { 
            display: inline-flex; 
            animation: ticker 18s linear infinite; 
            white-space: nowrap; 
          }
          
          .ticker-track span { 
            font-size: 10px; 
            font-weight: 700; 
            color: #f0ede8; 
            text-transform: uppercase; 
            letter-spacing: 0.1em; 
            padding: 0 32px; 
          }
        `
      }} />

      <main className="page-wrapper">
        <h1 
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: '32px',
            lineHeight: 1.05,
            textTransform: 'uppercase',
            color: '#111',
            marginBottom: '10px',
            maxWidth: '380px'
          }}
        >
          You're on Android.<br />Get the app.
        </h1>
        
        <p 
          style={{
            fontSize: '12px',
            color: '#555',
            lineHeight: 1.7,
            marginBottom: '32px',
            maxWidth: '320px'
          }}
        >
          The full experience is in the app — download the APK and install in under a minute.
        </p>

        <a 
          href="https://editorzzz.com/editorzzz.apk" 
          download 
          className="cta-btn" 
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            maxWidth: '380px',
            padding: '18px',
            background: '#111',
            color: '#f0ede8',
            border: '3px solid #111',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: '15px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            textDecoration: 'none'
          }}
        >
          ↓ Download — Android · Free
        </a>

        <p 
          style={{
            marginTop: '20px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: '13px',
            letterSpacing: '0.05em',
            color: '#888'
          }}
        >
          EDITORZZZ
        </p>

        <div className="ticker-container">
          <div className="ticker-track">
            <span>NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; FREE DOWNLOAD &nbsp;•&nbsp;</span>
            <span>NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; FREE DOWNLOAD &nbsp;•&nbsp;</span>
          </div>
        </div>
      </main>
    </>
  );
}