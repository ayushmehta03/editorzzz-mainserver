"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Crown, Star, MessageSquareQuote, ChevronDown, Eye, X, FileText, Loader2 } from "lucide-react";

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

  /* classic ornamental divider under the header */
  .edz-lb-divider {
    height: 1px;
    margin: 0 24px;
    background: linear-gradient(90deg, transparent, rgba(184,134,11,0.55) 20%, rgba(184,134,11,0.55) 80%, transparent);
  }

  .edz-lb-row {
    border: 1px solid rgba(17,17,17,0.18);
    border-radius: 10px;
    background: #fffdf8;
    transition: border-color 0.15s, background 0.15s;
    cursor: default;
  }
  .edz-lb-row:hover {
    border-color: #111;
    background: #fafac8;
  }
  .edz-lb-row-gold {
    border: 2px solid #111;
    border-radius: 10px;
    background: #fafac8;
    animation: edzGoldGlow 3.2s ease-in-out infinite;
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

  @keyframes edzGoldGlow {
    0%, 100% { box-shadow: 0 0 0 rgba(184,134,11,0); }
    50% { box-shadow: 0 0 18px rgba(184,134,11,0.28); }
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
    min-width: 0;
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

  .edz-username-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 150px;
  }

  /* score + view-submission cluster */
  .edz-score-cluster {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  /* ── VIEW button — reworked from solid black to the site's classic
     outlined pill so it doesn't clash with the rest of the row ── */
  .edz-view-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #fffdf8;
    color: #111;
    border: 1.5px solid #111;
    border-radius: 999px;
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: 7px 11px;
    cursor: pointer;
    white-space: nowrap;
    box-shadow: 2px 2px 0 rgba(17,17,17,0.14);
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }
  .edz-view-btn:hover {
    background: #111;
    color: #fafac8;
    box-shadow: 3px 3px 0 rgba(184,134,11,0.45);
  }

  @media (max-width: 480px) {
    .edz-view-btn span.edz-view-btn-label {
      display: none;
    }
    .edz-view-btn {
      padding: 8px;
    }
  }

  /* submission modal */
  .edz-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(17,17,17,0.6);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 16px;
  }

  .edz-modal-card {
    background: #f0ede8;
    border: 2px solid #111;
    border-radius: 12px;
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .edz-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 1px solid rgba(17,17,17,0.15);
    flex-shrink: 0;
    gap: 10px;
  }

  .edz-modal-close {
    background: #fffdf8;
    border: 1px solid #111;
    border-radius: 8px;
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.12s, transform 0.12s;
  }
  .edz-modal-close:hover {
    background: #fafac8;
  }

  .edz-modal-body {
    position: relative;
    padding: 16px;
    min-height: 220px;
    overflow-y: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #111;
  }

  .edz-modal-body img,
  .edz-modal-body video {
    max-width: 100%;
    max-height: 72vh;
    width: auto;
    height: auto;
    display: block;
    border-radius: 4px;
  }

  .edz-modal-empty {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: #888;
    text-align: center;
    padding: 40px 20px;
  }

  .edz-modal-spinner {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fafac8;
  }
  .edz-modal-spinner svg {
    animation: edzSpin 0.9s linear infinite;
  }
  @keyframes edzSpin {
    to { transform: rotate(360deg); }
  }
`;

// Show at most 10 characters of a username, then trail off with "…" —
// keeps rows tidy on both phone and laptop widths.
function truncateUsername(name: string, max = 10) {
  if (!name) return "";
  return name.length > max ? `${name.slice(0, max)}...` : name;
}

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

const VIDEO_EXTENSIONS = ["mp4", "webm", "mov", "ogg", "ogv", "m4v", "avi", "mkv", "3gp"];
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif", "heic", "heif"];

// Dynamically figures out whether a submission is an image or a video —
// prefers the real file extension from the URL (via the built-in URL API),
// falls back to the media_type field, and finally falls back to a sniff-on-load.
function detectMediaKind(mediaUrl: string, mediaType: string): "video" | "image" | "unknown" {
  if (!mediaUrl) return "unknown";

  let ext = "";
  try {
    const pathname = new URL(mediaUrl, typeof window !== "undefined" ? window.location.href : "https://placeholder.local").pathname;
    ext = (pathname.split(".").pop() || "").toLowerCase();
  } catch {
    ext = (mediaUrl.split(/[?#]/)[0].split(".").pop() || "").toLowerCase();
  }

  if (VIDEO_EXTENSIONS.includes(ext)) return "video";
  if (IMAGE_EXTENSIONS.includes(ext)) return "image";

  const type = (mediaType || "").toLowerCase();
  if (type.includes("video")) return "video";
  if (type.includes("image")) return "image";

  return "unknown";
}

function SubmissionModal({ user, onClose }: { user: any; onClose: () => void }) {
  const mediaUrl = user?.media_url;
  const mediaType = user?.media_type || "";
  const initialKind = detectMediaKind(mediaUrl, mediaType);

  // If we genuinely can't tell from the extension or media_type, try rendering
  // as an image first and fall back to video (or an empty state) if it errors.
  const [kind, setKind] = useState<"video" | "image" | "unknown">(
    initialKind === "unknown" && mediaUrl ? "image" : initialKind
  );
  const [failed, setFailed] = useState(false);
  const [mediaLoaded, setMediaLoaded] = useState(false);

  const isVideo = kind === "video";
  const isImage = kind === "image";
  const showSpinner = !failed && (isVideo || isImage) && !mediaLoaded;

  return (
    <motion.div
      className="edz-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        className="edz-lb edz-modal-card"
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 16 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="edz-modal-header">
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#888",
                marginBottom: 2,
              }}
            >
              SUBMISSION
            </div>
            <div
              className="edz-lb-heading edz-username-text"
              style={{ fontSize: 15, maxWidth: 320 }}
              title={user?.username}
            >
              {truncateUsername(user?.username)}
            </div>
          </div>
          <motion.button
            className="edz-modal-close"
            onClick={onClose}
            aria-label="Close"
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.15 }}
          >
            <X size={16} />
          </motion.button>
        </div>

        <div className="edz-modal-body">
          {showSpinner && (
            <div className="edz-modal-spinner">
              <Loader2 size={26} />
            </div>
          )}

          {failed || (!isVideo && !isImage) ? (
            <div className="edz-modal-empty">
              <FileText size={20} style={{ marginBottom: 8 }} />
              <div>No submission media available.</div>
            </div>
          ) : isVideo ? (
            <motion.video
              src={mediaUrl}
              controls
              autoPlay
              playsInline
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: mediaLoaded ? 1 : 0, scale: mediaLoaded ? 1 : 0.97 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onLoadedData={() => setMediaLoaded(true)}
              onError={() => {
                // Extension/type guess was wrong (or was itself the fallback guess) — try image instead.
                if (initialKind === "unknown") setKind("image");
                else setFailed(true);
              }}
            />
          ) : (
            <motion.img
              src={mediaUrl}
              alt={`${user?.username}'s submission`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: mediaLoaded ? 1 : 0, scale: mediaLoaded ? 1 : 0.97 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onLoad={() => setMediaLoaded(true)}
              onError={() => {
                // Extension/type guess was wrong (or was itself the fallback guess) — try video instead.
                if (initialKind === "unknown") setKind("video");
                else setFailed(true);
              }}
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Leaderboard({ leaderboard }: any) {
  const router = useRouter();
  const [activeSubmission, setActiveSubmission] = useState<any>(null);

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
              <motion.span
                style={{ display: "inline-flex" }}
                animate={{ rotate: [0, -10, 10, -6, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
              >
                <Trophy size={11} color="#888" />
              </motion.span>
              HALL OF FAME
            </div>
            <div
              className="edz-lb-heading"
              style={{ fontSize: "clamp(18px, 4vw, 26px)", lineHeight: 1 }}
            >
              LEADERBOARD
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.3, ease: "easeOut" }}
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
          </motion.div>
        </div>

        <div className="edz-lb-divider" />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 24px 10px",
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
              const hasSubmission = user.has_submitted && user.media_url;

              return (
                <motion.div
                  key={user.submission_id}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05, type: "spring", stiffness: 320, damping: 26 }}
                  whileHover={{ y: -3, boxShadow: "0 8px 18px rgba(17,17,17,0.14)" }}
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
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Left: rank + avatar + name — all clickable */}
                    <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                      {/* Rank number / icon — not clickable */}
                      <div style={{ width: 28, textAlign: "center", flexShrink: 0 }}>
                        {user.rank <= 3 ? (
                          <motion.div
                            style={{ display: "flex", justifyContent: "center" }}
                            initial={{ scale: 0, rotate: -25 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: index * 0.05 + 0.1, type: "spring", stiffness: 380, damping: 18 }}
                          >
                            {user.rank === 1 ? (
                              <Crown size={18} style={{ color: "#b8860b", fill: "#b8860b" }} />
                            ) : user.rank === 2 ? (
                              <span className="edz-lb-heading" style={{ fontSize: 15, color: "#888" }}>2</span>
                            ) : (
                              <span className="edz-lb-heading" style={{ fontSize: 15, color: "#c8a87a" }}>3</span>
                            )}
                          </motion.div>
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
                        whileHover={{ scale: 1.015 }}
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
                        <div style={{ minWidth: 0 }}>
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
                            title={user.username}
                          >
                            {truncateUsername(user.username)}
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

                    {/* Right: view submission + score — not clickable to profile */}
                    <div className="edz-score-cluster">
                      {hasSubmission && (
                        <motion.button
                          className="edz-view-btn"
                          onClick={() => setActiveSubmission(user)}
                          aria-label={`View ${user.username}'s submission`}
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 + 0.15, type: "spring", stiffness: 400, damping: 20 }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.92, y: 0 }}
                        >
                          <Eye size={11} />
                          <span className="edz-view-btn-label">VIEW</span>
                        </motion.button>
                      )}

                      <div style={{ textAlign: "right" }}>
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
                  </div>

                  {/* Remark */}
                  {hasRemark && <RemarkToggle remark={user.remark} />}
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>

      {/* Submission preview modal */}
      <AnimatePresence>
        {activeSubmission && (
          <SubmissionModal
            user={activeSubmission}
            onClose={() => setActiveSubmission(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}