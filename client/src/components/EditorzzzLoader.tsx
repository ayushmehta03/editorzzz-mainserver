"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

  .edz-loader * { box-sizing: border-box; }

  .edz-loader {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: #f0ede8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'Space Mono', monospace;
    color: #111;
    gap: 32px;
    padding: 24px;
  }

  .edz-loader-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    max-width: 320px;
  }

  .edz-loader-row {
    display: grid;
    grid-template-columns: 1fr 60px 1fr;
    gap: 0;
    border: 2px solid #111;
    background: #111;
    height: 44px;
    overflow: hidden;
  }

  .edz-loader-cell {
    background: #f0ede8;
  }

  .edz-loader-cell--dark {
    background: #2c2c2a;
  }

  .edz-loader-row > .edz-loader-cell:not(:last-child),
  .edz-loader-row > .edz-loader-cell--dark:not(:last-child) {
    border-right: 2px solid #111;
  }

  .edz-needle-wrap {
    position: relative;
    width: 100%;
    max-width: 320px;
    display: flex;
    justify-content: center;
  }

  .edz-needle {
    position: absolute;
    top: -16px;
    width: 6px;
    height: calc(100% + 32px);
    background: #e8453c;
    border-radius: 0;
  }

  .edz-needle-cap {
    position: absolute;
    top: -28px;
    width: 22px;
    height: 22px;
    background: #e8453c;
    clip-path: polygon(0% 0%, 100% 0%, 50% 100%);
    left: 50%;
    transform: translateX(-50%);
  }

  .edz-needle-foot {
    position: absolute;
    bottom: -16px;
    width: 6px;
    height: 8px;
    background: #e8453c;
    left: 50%;
    transform: translateX(-50%);
  }

  .edz-loader-brand {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    font-size: clamp(24px, 6vw, 36px);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #111;
    text-align: center;
  }

  .edz-loader-text-wrap {
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .edz-loader-text {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: #555;
    text-align: center;
    white-space: nowrap;
  }

  .edz-loader-bar-track {
    width: 100%;
    max-width: 320px;
    height: 6px;
    border: 2px solid #111;
    background: #fff;
    overflow: hidden;
  }

  .edz-loader-bar-fill {
    height: 100%;
    background: #111;
  }

  .edz-loader-pct {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    font-size: 14px;
    letter-spacing: 0.08em;
    color: #111;
    min-width: 48px;
    text-align: right;
  }

  .edz-loader-bar-row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 320px;
  }

  .edz-loader-bar-row .edz-loader-bar-track {
    flex: 1;
  }
`;

const LOADING_MESSAGES = [
  "STOP GETTING LOWBALLED",
  "LOADING YOUR FREQUENCY",
  "SUBMIT. GET JUDGED. GET HIRED.",
  "NO POLISH. NO FLUFF.",
  "SYNCING THE ARENA",
  "PULLING YOUR SCORE",
  "YOUR TALENT. YOUR PRICE.",
];

interface EditorzzzLoaderProps {
  progress?: number;
  messages?: string[];
}

export default function EditorzzzLoader({
  progress,
  messages = LOADING_MESSAGES,
}: EditorzzzLoaderProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [internalProgress, setInternalProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % messages.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [messages.length]);

  useEffect(() => {
    if (progress !== undefined) return;
    const interval = setInterval(() => {
      setInternalProgress((p) => (p >= 96 ? 96 : p + Math.random() * 8));
    }, 200);
    return () => clearInterval(interval);
  }, [progress]);

  const displayProgress = progress !== undefined ? progress : internalProgress;
  const clamped = Math.min(100, Math.max(0, Math.round(displayProgress)));

  // Pattern matching the reference film-strip image: 3 rows of light/dark blocks
  const rowPatterns = [
    ["light", "dark", "light"],
    ["dark", "light", "dark"],
    ["light", "dark", "light"],
  ];

  return (
    <>
      <style>{GLOBAL_STYLE}</style>
      <div className="edz-loader" role="status" aria-live="polite">
        {/* Film strip with scanning needle */}
        <div className="edz-needle-wrap">
          <div className="edz-loader-rows">
            {rowPatterns.map((row, ri) => (
              <div className="edz-loader-row" key={ri}>
                {row.map((cell, ci) => (
                  <div
                    key={ci}
                    className={cell === "dark" ? "edz-loader-cell--dark" : "edz-loader-cell"}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Animated needle scanning left-right across the strips */}
          <motion.div
            style={{ position: "absolute", top: 0, height: "100%" }}
            animate={{
              left: ["8%", "92%", "8%"],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="edz-needle-cap" />
            <div className="edz-needle" />
            <div className="edz-needle-foot" />
          </motion.div>
        </div>

        {/* Brand name */}
        <motion.div
          className="edz-loader-brand"
          animate={{ opacity: [1, 0.6, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          EDITORZZZ
        </motion.div>

        {/* Rotating message */}
        <div className="edz-loader-text-wrap">
          <AnimatePresence mode="wait">
            <motion.div
              key={msgIndex}
              className="edz-loader-text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {messages[msgIndex]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress bar */}
        <div className="edz-loader-bar-row">
          <div className="edz-loader-bar-track">
            <motion.div
              className="edz-loader-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${clamped}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
          <div className="edz-loader-pct">{clamped}%</div>
        </div>
      </div>
    </>
  );
}
