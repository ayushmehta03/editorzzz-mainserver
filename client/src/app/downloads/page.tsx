"use client";

export default function DownloadsPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes dl-ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes dl-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(17,17,17,0.4); } 60% { box-shadow: 0 0 0 12px rgba(17,17,17,0); } }
        .ez-cta { animation: dl-pulse 2.2s infinite; transition: background 0.15s, color 0.15s; }
        .ez-cta:hover { background: #f0ede8 !important; color: #111 !important; animation: none; }
        .ez-cta:active { transform: translate(2px, 2px); animation: none; }
      `}</style>

      <main style={{ background: "#f0ede8", fontFamily: "'Space Mono', monospace", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 24px 80px" }}>

        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: "30px", letterSpacing: "-1px", color: "#111", marginBottom: "32px" }}>
          EDITOR<span style={{ background: "#111", color: "#fafac8", padding: "0 5px" }}>ZZZ</span>
        </div>

        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: "30px", lineHeight: 1.05, textTransform: "uppercase", color: "#111", marginBottom: "10px" }}>
          You're on Android.<br />Get the app.
        </h1>

        <p style={{ fontSize: "12px", color: "#555", lineHeight: 1.7, marginBottom: "32px", maxWidth: "320px" }}>
          The full experience is in the app — download the APK and install in under a minute.
        </p>

        <a href="/editorzzz.apk" download className="ez-cta" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", maxWidth: "380px", padding: "18px", background: "#111", color: "#f0ede8", border: "3px solid #111", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: "15px", textTransform: "uppercase", letterSpacing: "0.06em", textDecoration: "none" }}>
          ↓ Download — Android · Free
        </a>
      </main>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111", overflow: "hidden", padding: "7px 0", borderTop: "3px solid #111" }}>
        <div style={{ display: "inline-flex", animation: "dl-ticker 18s linear infinite", whiteSpace: "nowrap" }}>
          {[1, 2].map((k) => (
            <span key={k} style={{ fontSize: "10px", fontWeight: 700, color: "#f0ede8", textTransform: "uppercase", letterSpacing: "0.1em", padding: "0 32px" }}>
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; FREE DOWNLOAD &nbsp;•&nbsp;
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
