"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Download,
  CheckCircle2,
  Clapperboard,
  Trophy,
  Radar,
  ArrowRight,
  ShieldAlert,
  FileDown,
  MousePointerClick,
  PlayCircle,
} from "lucide-react";

export default function DownloadsPage() {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => setDownloading(false), 3000);
  };

  const features = [
    { Icon: Clapperboard, text: "Submit your edits directly from your phone" },
    { Icon: Trophy, text: "Get notified the moment Frame results drop" },
    { Icon: Radar, text: "Track your Frequency score in real time" },
  ];

  const steps = [
    { Icon: FileDown, text: "Download the APK above" },
    { Icon: MousePointerClick, text: "Open the downloaded file" },
    { Icon: ShieldAlert, text: 'Allow "Install unknown apps" if prompted' },
    { Icon: PlayCircle, text: "Install and open Editorzzz" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f0ede8; }

        @keyframes dl-ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes dl-pulse-ring {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>

      <main
        style={{
          minHeight: "100vh",
          background: "#f0ede8",
          fontFamily: "'Space Mono', monospace",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          paddingBottom: "64px",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          style={{ width: "100%", maxWidth: "480px" }}
        >
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            style={{ marginBottom: "32px" }}
          >
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: "36px",
                letterSpacing: "-1px",
                color: "#111111",
                lineHeight: 1,
              }}
            >
              EDITOR
            </span>
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: "36px",
                letterSpacing: "-1px",
                lineHeight: 1,
                background: "#111111",
                color: "#fafac8",
                padding: "0 6px",
              }}
            >
              ZZZ
            </span>
          </motion.div>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            style={{ border: "3px solid #111111", background: "#f0ede8" }}
          >
            {/* Header */}
            <div
              style={{
                background: "#111111",
                color: "#f0ede8",
                padding: "20px 24px",
                borderBottom: "3px solid #111111",
              }}
            >
              <p
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.15em",
                  color: "#888888",
                  marginBottom: "6px",
                }}
              >
                Get the app
              </p>
              <h1
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: "22px",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  lineHeight: 1.1,
                }}
              >
                This page is better in the app
              </h1>
            </div>

            {/* Body */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "0" }}>
              {/* Why app */}
              {features.map(({ Icon, text }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + i * 0.08 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "14px 0",
                    borderBottom: "2px solid #111111",
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      flexShrink: 0,
                      background: "#111111",
                      border: "2px solid #111111",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={16} strokeWidth={2.5} color="#fafac8" />
                  </div>
                  <p
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "#111111",
                      lineHeight: 1.5,
                    }}
                  >
                    {text}
                  </p>
                </motion.div>
              ))}

              {/* Download button */}
              <motion.a
                href="/editorzzz.apk"
                download
                onClick={handleDownload}
                whileTap={{ scale: 0.98 }}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  marginTop: "24px",
                  padding: "16px",
                  background: downloading ? "#555555" : "#111111",
                  color: "#f0ede8",
                  border: "2px solid #111111",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: "14px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  textDecoration: "none",
                  cursor: "pointer",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  if (!downloading) {
                    (e.currentTarget as HTMLAnchorElement).style.background = "#f0ede8";
                    (e.currentTarget as HTMLAnchorElement).style.color = "#111111";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!downloading) {
                    (e.currentTarget as HTMLAnchorElement).style.background = "#111111";
                    (e.currentTarget as HTMLAnchorElement).style.color = "#f0ede8";
                  }
                }}
              >
                {downloading ? (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: "flex", alignItems: "center", gap: "10px" }}
                  >
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      style={{ display: "flex" }}
                    >
                      <CheckCircle2 size={18} strokeWidth={3} />
                    </motion.span>
                    Downloading...
                  </motion.span>
                ) : (
                  <>
                    <motion.span
                      animate={{ y: [0, 3, 0] }}
                      transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                      style={{ display: "flex" }}
                    >
                      <Download size={18} strokeWidth={3} />
                    </motion.span>
                    Download APK — Android
                  </>
                )}
              </motion.a>

              {/* Install instructions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 }}
                style={{
                  marginTop: "16px",
                  border: "2px solid #111111",
                  background: "#fafac8",
                  padding: "14px",
                }}
              >
                <p
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "#555555",
                    marginBottom: "10px",
                  }}
                >
                  How to install
                </p>
                {steps.map(({ Icon, text }, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "6px 0",
                    }}
                  >
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        flexShrink: 0,
                        border: "2px solid #111111",
                        background: "#f0ede8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 900,
                        fontSize: "10px",
                        color: "#111111",
                      }}
                    >
                      {i + 1}
                    </div>
                    <Icon size={14} strokeWidth={2.5} color="#111111" style={{ flexShrink: 0 }} />
                    <p
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: "11px",
                        color: "#111111",
                        lineHeight: 1.6,
                      }}
                    >
                      {text}
                    </p>
                  </div>
                ))}
              </motion.div>

              {/* Continue in browser */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.6 }}
                style={{ marginTop: "20px", textAlign: "center" }}
              >
                <Link
                  href="/home"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#888888",
                    textDecoration: "underline",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Continue in browser instead
                  <ArrowRight size={12} strokeWidth={3} />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.7 }}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: "10px",
              color: "#888888",
              textAlign: "center",
              marginTop: "16px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Android only · iOS coming soon
          </motion.p>
        </motion.div>
      </main>

      {/* Ticker */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#111111",
          overflow: "hidden",
          padding: "7px 0",
          borderTop: "3px solid #111111",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            animation: "dl-ticker 16s linear infinite",
            whiteSpace: "nowrap",
          }}
        >
          {[1, 2].map((k) => (
            <span
              key={k}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: "10px",
                fontWeight: 700,
                color: "#f0ede8",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                padding: "0 32px",
              }}
            >
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; TOURNAMENT COMING SOON &nbsp;•&nbsp;
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
