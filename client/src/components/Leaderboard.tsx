"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Crown, Star, MessageSquareQuote, ChevronDown } from "lucide-react";

const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

  .edz-lb * { box-sizing: border-box; }
  .edz-lb {
    font-family: 'Space Mono', monospace;
    color: #111;
  }
  .edz-lb-heading {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0;
    color: #111;
  }
  .edz-lb-row {
    border: 1px solid rgba(17,17,17,0.18);
    border-radius: 10px;
    background: #fffdf8;
    transition: border-color 0.15s, background 0.15s, transform 0.15s;
    cursor: default;
  }
  .edz-lb-row:hover {
    border-color: #111;
    background: #fafac8;
    transform: translateY(-1px);
  }
  .edz-lb-row-gold {
    border: 2px solid #111;
    border-radius: 10px;
    background: #fafac8;
  }
  .edz-lb-row-silver {
    border: 1px solid rgba(17,17,17,0.26);
    border-radius: 10px;
    background: #f7f7f5;
  }
  .edz-lb-row-bronze {
    border: 1px solid rgba(200,168,122,0.8);
    border-radius: 10px;
    background: #fdf6ee;
  }

  .edz-remark-btn {
    background: none;
    border: none;
    border-radius: 999px;
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #888;
    padding: 5px 9px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: border-color 0.12s, color 0.12s, background 0.12s;
  }
  .edz-remark-btn:hover {
    color: #111;
    background: #fafac8;
  }
  .edz-remark-btn-open {
    color: #111;
    background: #fafac8;
  }

  .edz-remark-box {
    background: rgba(255,255,255,0.72);
    border-radius: 8px;
    padding: 12px 14px;
    margin-top: 8px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: #333;
    line-height: 1.65;
    position: relative;
  }

  .edz-remark-label {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #888;
    margin-bottom: 4px;
  }

  /* clickable user identity */
  .edz-user-link {
    display: flex;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    text-decoration: none;
    outline: none;
    border-radius: 8px;
  }
  .edz-user-link:focus-visible {
    outline: 2px solid #111;
    outline-offset: 2px;
  }
  .edz-user-link:hover .edz-avatar-wrap {
    outline: 1px solid #111;
    outline-offset: 2px;
  }
  .edz-user-link:hover .edz-username-text {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 2px;
  }
`;

function getRankStyles(rank: number) {
  if (rank === 1) return "edz-lb-row-gold";
  if (rank === 2) return "edz-lb-row-silver";
  if (rank === 3) return "edz-lb-row-bronze";
  return "edz-lb-row";
}

function getRankLabel(rank: number) {
  if (rank === 1) return { color: "#b8860b" };
  if (rank === 2) return { color: "#888" };
  if (rank === 3) return { color: "#c8a87a" };
  return { color: "#555" };
}

function RemarkToggle({ remark }: { remark: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ marginTop: 6 }}>
      <button
        className={`edz-remark-btn ${open ? "edz-remark-btn-open" : ""}`}
        onClick={() => setOpen((v) => !v)}
      >
        <MessageSquareQuote size={10} />
        JUDGE'S REMARK
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
          style={{ display: "inline-flex" }}
        >
          <ChevronDown size={9} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="edz-remark-box">
              <div className="edz-remark-label">JUDGE'S REMARK</div>
              <div>"{remark}"</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Leaderboard({ leaderboard }: any) {
  const router = useRouter();

  const goToProfile = (user: any) => {
    // support whatever ID field your API returns
    const id = user.user_id || user.userId || user._id || user.id;
    if (id) router.push(`/user/${id}`);
  };

  return (
    <>
      <style>{GLOBAL_STYLE}</style>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="edz-lb"
        style={{
          background: "#f0ede8",
          border: "2px solid #111",
          borderRadius: 12,
          padding: "0",
          maxWidth: 680,
          width: "100%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "20px 24px 18px",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                color: "#888",
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 4,
              }}
            >
              <Trophy size={11} color="#888" />
              HALL OF FAME
            </div>
            <div
              className="edz-lb-heading"
              style={{ fontSize: "clamp(18px, 4vw, 26px)", lineHeight: 1 }}
            >
              LEADERBOARD
            </div>
          </div>

          <div
            style={{
              border: "1px solid #111",
              borderRadius: 9,
              padding: "8px 16px",
              textAlign: "right",
              background: "#fffdf8",
            }}
          >
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#888",
              }}
            >
              TOTAL ENTRIES
            </div>
            <div
              className="edz-lb-heading"
              style={{ fontSize: 18, lineHeight: 1.1, marginTop: 2 }}
            >
              {leaderboard.length}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 24px 10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "#888",
                width: 28,
                textAlign: "center",
              }}
            >
              POS
            </span>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "#888",
              }}
            >
              CONTENDER
            </span>
          </div>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 9,
              textTransform: "uppercase",
              letterSpacing: "0.14em",
              color: "#888",
            }}
          >
            FREQUENCY
          </span>
        </div>

        {/* ── ROWS ────────────────────────────────────────── */}
        <div
          style={{ padding: "8px 14px 16px", display: "flex", flexDirection: "column", gap: 8 }}
        >
          {leaderboard.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                padding: "48px 24px",
                textAlign: "center",
                border: "2px dashed #b8b4ad",
                borderRadius: 10,
                background: "#fffdf8",
              }}
            >
              <div
                className="edz-lb-heading"
                style={{ fontSize: 15, marginBottom: 6, color: "#555" }}
              >
                THE ARENA IS QUIET
              </div>
              <p
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  color: "#888",
                }}
              >
                Be the first to leave your mark.
              </p>
            </motion.div>
          ) : (
            leaderboard.map((user: any, index: number) => {
              const isTopThree = user.rank <= 3;
              const { color } = getRankLabel(user.rank);
              const hasRemark = user.remark && user.remark.trim().length > 0;

              return (
                <motion.div
                  key={user.submission_id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.25 }}
                  className={getRankStyles(user.rank)}
                  style={{ padding: "13px 14px" }}
                >
                  {/* Main row */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    {/* Left: rank + avatar + name — all clickable */}
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      {/* Rank number / icon — not clickable */}
                      <div style={{ width: 28, textAlign: "center", flexShrink: 0 }}>
                        {user.rank <= 3 ? (
                          <div style={{ display: "flex", justifyContent: "center" }}>
                            {user.rank === 1 ? (
                              <Crown size={18} style={{ color: "#b8860b", fill: "#b8860b" }} />
                            ) : user.rank === 2 ? (
                              <span className="edz-lb-heading" style={{ fontSize: 15, color: "#888" }}>2</span>
                            ) : (
                              <span className="edz-lb-heading" style={{ fontSize: 15, color: "#c8a87a" }}>3</span>
                            )}
                          </div>
                        ) : (
                          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#888", fontWeight: 700 }}>
                            {user.rank}
                          </span>
                        )}
                      </div>

                      {/* Avatar + name — clickable unit */}
                      <motion.div
                        className="edz-user-link"
                        onClick={() => goToProfile(user)}
                        whileTap={{ x: 1, y: 1 }}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && goToProfile(user)}
                        aria-label={`View ${user.username}'s profile`}
                      >
                        {/* Avatar */}
                        <div
                          className="edz-avatar-wrap"
                          style={{
                            width: 38,
                            height: 38,
                            border: user.rank === 1 ? "2px solid #b8860b" : "1px solid #111",
                            borderRadius: 8,
                            overflow: "hidden",
                            flexShrink: 0,
                            position: "relative",
                            transition: "outline 0.12s",
                          }}
                        >
                          <img
                            src={user.profile_image || "/default-avatar.png"}
                            alt={user.username}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                          {user.rank === 1 && (
                            <div
                              style={{
                                position: "absolute",
                                top: -1,
                                right: -1,
                                background: "#b8860b",
                                borderBottomLeftRadius: 6,
                                width: 12,
                                height: 12,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Star size={7} color="#fafac8" fill="#fafac8" />
                            </div>
                          )}
                        </div>

                        {/* Name block */}
                        <div>
                          <div
                            className="edz-username-text"
                            style={{
                              fontFamily: "'Space Grotesk', sans-serif",
                              fontWeight: 900,
                              fontSize: isTopThree ? 14 : 13,
                              color: "#111",
                              letterSpacing: "0.01em",
                              lineHeight: 1.2,
                              transition: "text-decoration 0.1s",
                            }}
                          >
                            {user.username}
                          </div>
                          {user.rank === 1 && (
                            <div
                              style={{
                                fontFamily: "'Space Mono', monospace",
                                fontSize: 9,
                                textTransform: "uppercase",
                                letterSpacing: "0.14em",
                                color: "#b8860b",
                                fontWeight: 700,
                                marginTop: 2,
                              }}
                            >
                              ★ MASTER OF ARENA
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </div>

                    {/* Right: score — not clickable */}
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div
                        className="edz-lb-heading"
                        style={{
                          fontSize: isTopThree ? 18 : 15,
                          color: color,
                          letterSpacing: "0.04em",
                          lineHeight: 1,
                        }}
                      >
                        {user.points.toLocaleString()}
                      </div>
                      <div
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 8,
                          textTransform: "uppercase",
                          letterSpacing: "0.12em",
                          color: "#888",
                          marginTop: 2,
                        }}
                      >
                        PTS
                      </div>
                    </div>
                  </div>

                  {/* Remark */}
                  {hasRemark && <RemarkToggle remark={user.remark} />}
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>
    </>
  );
}
