"use client";

import { useEffect, useState, useRef, type MouseEvent } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getUserById, getMe, toggleLike } from "@/lib/api";
import tick from "../../../../public/blue.png";

import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import PostCard from "@/components/PostCard";
import {
  BriefcaseBusiness,
  Heart,
  MessageCircle,
  Trophy,
  X,
  Grid2X2,
  Radar,
  EyeOff,
  Share2,
  Copy,
  Check,
  Link2,
  User,
  Sparkles,
} from "lucide-react";
import Image from "next/image";

const TOKEN = {
  bg: "#f0ede8",
  fg: "#111111",
  accent: "#fafac8",
  muted: "#555555",
  hint: "#888888",
};

const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
  
  .edz-root * { box-sizing: border-box; }
  .edz-root {
    background: #f0ede8;
    min-height: 100vh;
    font-family: 'Space Mono', monospace;
    color: #111;
  }
  
  /* Buttons */
  .edz-btn, .edz-btn-ghost {
    border: 2px solid #111;
    border-radius: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    cursor: pointer;
    padding: 10px 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background 0.15s, color 0.15s, transform 0.1s;
    font-size: 13px;
    width: 100%;
  }
  .edz-btn { background: #111; color: #f0ede8; }
  .edz-btn:hover { background: #f0ede8; color: #111; }
  .edz-btn-ghost { background: #f0ede8; color: #111; }
  .edz-btn-ghost:hover { background: #111; color: #f0ede8; }
  .edz-btn:active, .edz-btn-ghost:active { transform: translate(2px, 2px); }

  /* Badges */
  .edz-badge, .edz-badge-green {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    padding: 6px 12px;
    border-radius: 6px;
    font-family: 'Space Mono', monospace;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .edz-badge { background: #111; color: #f0ede8; }
  .edz-badge-green { background: #111; color: #aaffaa; }

  /* Ticker */
  .edz-ticker {
    background: #111;
    color: #f0ede8;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    border-bottom: 3px solid #111;
    overflow: hidden;
    white-space: nowrap;
    padding: 10px 0;
  }
  .edz-ticker-inner {
    display: inline-block;
    animation: ticker 25s linear infinite;
  }
  @keyframes ticker {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }

  /* Typography */
  .edz-heading {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #111;
  }

  /* Layout Grid */
  .edz-layout {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 24px;
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 40px;
    align-items: start;
  }
  .edz-sidebar {
    position: sticky;
    top: 40px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .edz-main-content {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
  @media (max-width: 900px) {
    .edz-layout { grid-template-columns: 1fr; padding: 24px 16px; gap: 32px; }
    .edz-sidebar { position: relative; top: 0; }
  }

  /* Stat Box Grid */
  .edz-stat-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 3px solid #111;
    background: #fff;
  }
  .edz-stat-cell {
    padding: 24px 16px;
    border-right: 3px solid #111;
    text-align: left;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .edz-stat-cell:last-child { border-right: none; }
  @media (max-width: 600px) {
    .edz-stat-grid { grid-template-columns: 1fr; }
    .edz-stat-cell { border-right: none; border-bottom: 3px solid #111; flex-direction: row; align-items: center; }
    .edz-stat-cell:last-child { border-bottom: none; }
  }

  /* Profile Frame */
  .edz-avatar-frame {
    width: 100%;
    aspect-ratio: 1;
    border: 3px solid #111;
    position: relative;
    overflow: hidden;
    background: #fff;
    border-radius: 8px;
  }
  .edz-avatar-frame img {
    width: 100%; height: 100%; object-fit: cover;
  }

  @keyframes tick-shimmer {
    0%   { filter: brightness(1) drop-shadow(0 0 0px #4fa3ff); }
    40%  { filter: brightness(1.35) drop-shadow(0 0 6px #4fa3ffcc); }
    100% { filter: brightness(1) drop-shadow(0 0 0px #4fa3ff); }
  }
  .edz-tick-img { animation: tick-shimmer 3s ease-in-out infinite; display: block; }

  /* Skills / Expertise chips */
  .edz-skills-label {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #888;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .edz-skills-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .edz-skill-chip {
    border: 1.5px solid #111;
    border-radius: 6px;
    padding: 6px 12px;
    background: #fff;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #111;
    cursor: default;
    white-space: nowrap;
  }
  .edz-skill-chip:hover {
    background: #111;
    color: #fafac8;
  }
`;

// ─────────────────────────────────────────────────────────────
// SKILLS UTIL — converts snake_case / camelCase map keys into
// readable labels, e.g. "color_grading" -> "Color Grading"
// ─────────────────────────────────────────────────────────────
function formatSkillName(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─────────────────────────────────────────────────────────────
// SKILLS / EXPERTISE
// Reads the skills_expertise map ({ skillName: boolean }) and
// only renders the skills whose value is true. Renders nothing
// if there are none, so the layout stays clean either way.
// ─────────────────────────────────────────────────────────────
function SkillsExpertise({ skills }: { skills?: Record<string, boolean> }) {
  const activeSkills = Object.entries(skills || {})
    .filter(([, v]) => !!v)
    .map(([k]) => k);

  if (activeSkills.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="edz-skills-label">
        <Sparkles size={11} /> EXPERTISE
      </div>
      <motion.div
        className="edz-skills-wrap"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      >
        {activeSkills.map((skill) => (
          <motion.span
            key={skill}
            className="edz-skill-chip"
            variants={{
              hidden: { opacity: 0, y: 8, scale: 0.92 },
              show: { opacity: 1, y: 0, scale: 1 },
            }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
          >
            {formatSkillName(skill)}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VERIFIED TICK
// ─────────────────────────────────────────────────────────────
function VerifiedTick() {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -30, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.12 }}
      whileHover={{ scale: 1.2, rotate: [0, -8, 8, 0] }}
      style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
    >
      <span style={{ display: "block", width: 20, height: 20, position: "relative" }}>
        <Image src={tick} alt="Verified" fill sizes="20px" className="edz-tick-img" style={{ objectFit: "contain" }} />
      </span>
    </motion.span>
  );
}

// ─────────────────────────────────────────────────────────────
// SHARE MODAL
// ─────────────────────────────────────────────────────────────
function ShareModal({ userId, username, onClose }: { userId: string; username: string; onClose: () => void; }) {
  const url = `https://editorzzz.com/user/${userId}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(17,17,17,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.88, opacity: 0, y: 24 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }} onClick={(e) => e.stopPropagation()}
        style={{ background: "#f0ede8", border: "2px solid #111", borderRadius: 8, maxWidth: 400, width: "100%", overflow: "hidden" }}
      >
        <div style={{ background: "#111", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Share2 size={13} color="#f0ede8" />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "#f0ede8" }}>
              SHARE THIS PROFILE
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 2 }}>
            <X size={16} color="#888" />
          </button>
        </div>

        <div style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", border: "1px solid #111", borderRadius: 6, background: "#fff", marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, border: "1px solid #111", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", background: "#f0ede8", flexShrink: 0 }}>
              <User size={15} color="#111" />
            </div>
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 13, textTransform: "uppercase" }}>@{username}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#888", marginTop: 2 }}>EDITORZZZ PROFILE</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <div className="edz-badge" style={{ fontSize: 9, padding: "4px 8px" }}>PUBLIC</div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#888", display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Link2 size={10} /> YOUR LINK
            </div>
            <div style={{ display: "flex", border: "1px solid #111", borderRadius: 6, overflow: "hidden" }}>
              <div style={{ flex: 1, padding: "10px 12px", fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#555", background: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {url}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }} onClick={handleCopy}
                style={{ background: copied ? "#aaffaa" : "#111", border: "none", borderLeft: "2px solid #111", padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: copied ? "#111" : "#f0ede8", transition: "background 0.2s, color 0.2s", whiteSpace: "nowrap", flexShrink: 0 }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "COPIED!" : "COPY"}
              </motion.button>
            </div>
          </div>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#888", lineHeight: 1.7, margin: 0, textAlign: "center" }}>
            Anyone with this link can view this profile.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// SKELETON (Matched to Grid Layout)
// ─────────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <>
      <style>{`
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.8} 100%{opacity:.4} }
        .sk { background: #dcd9d4; animation: shimmer 1.4s ease-in-out infinite; }
      `}</style>
      <div className="edz-layout">
        <aside className="edz-sidebar">
          <div className="sk" style={{ width: "100%", aspectRatio: 1, border: "3px solid #111" }} />
          <div className="sk" style={{ width: "80%", height: 36, marginTop: 8 }} />
          <div className="sk" style={{ width: "50%", height: 20 }} />
          <div className="sk" style={{ width: "100%", height: 60, marginTop: 16 }} />
        </aside>
        <div className="edz-main-content">
          <div className="sk" style={{ width: "100%", height: 80, border: "3px solid #111" }} />
          <div className="edz-stat-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="edz-stat-cell sk" style={{ border: "none", borderRight: i < 2 ? "3px solid #111" : "none" }}>
                <div style={{ height: 100 }} />
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
             {[0, 1, 2, 3].map(i => (
               <div key={i} className="sk" style={{ aspectRatio: "4/5", border: "2px solid #111" }} />
             ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// FREQUENCY TOOLTIP
// ─────────────────────────────────────────────────────────────
function FrequencyTooltip() {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<any>(null);
  const show = () => { clearTimeout(timerRef.current); setVisible(true); };
  const hide = () => { timerRef.current = setTimeout(() => setVisible(false), 120); };

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }} style={{ background: "none", border: "none", padding: "4px 4px", cursor: "pointer", display: "flex", alignItems: "center", lineHeight: 1 }} aria-label="What is Frequency?">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
        </svg>
      </motion.button>
      <AnimatePresence>
        {visible && (
          <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.18, ease: "easeOut" }} onMouseEnter={show} onMouseLeave={hide} style={{ position: "absolute", bottom: "calc(100% + 12px)", left: "50%", transform: "translateX(-50%)", width: 280, background: "#f0ede8", border: "1px solid #111", borderRadius: 8, padding: "16px 18px", zIndex: 999, pointerEvents: "auto" }}>
            <div style={{ position: "absolute", bottom: -9, left: "50%", transform: "translateX(-50%)", width: 14, height: 8, overflow: "hidden" }}>
              <div style={{ width: 14, height: 14, background: "#f0ede8", border: "1px solid #111", transform: "rotate(45deg)", transformOrigin: "top left", marginTop: -1, marginLeft: 1 }} />
            </div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", color: "#111", borderBottom: "1.5px solid #111", paddingBottom: 8, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="#111" stroke="#111" strokeWidth="1">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              WHAT IS FREQUENCY?
            </div>
            {["Earned through tournaments,","calculated by the algo.","","Higher Frequency → stronger","signal on Radar.","","Clients find you only when","you hit the threshold.","","You don't set it.","You earn it."].map((line, i) =>
              line === "" ? <div key={i} style={{ height: 6 }} /> : (
                <div key={i} style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: i >= 9 ? "#111" : "#555", fontWeight: i >= 9 ? 700 : 400, lineHeight: 1.6 }}>{line}</div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{ border: "2px dashed #111", borderRadius: 8, padding: "64px 24px", textAlign: "center", background: "#fff" }}>
      <div className="edz-heading" style={{ fontSize: 20, marginBottom: 8 }}>EMPTY WORKSPACE</div>
      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.muted }}>This editor hasn't submitted anything yet.</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GRID ITEM
// Like button only does anything for logged-in users (onLikeChange
// optional). Logged-out visitors still see counts but tapping the
// heart is a no-op (no API call), so the route stays public-safe.
// ─────────────────────────────────────────────────────────────
function GridItem({
  post,
  onClick,
  isLoggedIn,
  onLikeChange,
}: {
  post: any;
  onClick: () => void;
  isLoggedIn: boolean;
  onLikeChange?: (postId: string, liked: boolean, likeCount: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [liked, setLiked] = useState(!!post.liked);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    setLiked(!!post.liked);
    setLikeCount(post.like_count || 0);
  }, [post.liked, post.like_count]);

  const isVideo =
    post.media_url?.includes("/video/upload/") ||
    /\.(mp4|webm|mov|m4v)$/i.test(post.media_url || "");

  useEffect(() => {
    if (!isVideo) return;
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.6 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [isVideo]);

  const handleLikeClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    // Logged-out visitors get a harmless pulse animation, no API call.
    if (!isLoggedIn) {
      setPulsing(true);
      setTimeout(() => setPulsing(false), 520);
      return;
    }

    const prevLiked = liked;
    const prevCount = likeCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setLikeCount(nextCount);
    setPulsing(true);
    setTimeout(() => setPulsing(false), 280);

    try {
      const res = await toggleLike(post._id);
      const finalCount = Math.max(0, prevCount + (res.liked ? 1 : -1));
      setLiked(res.liked);
      setLikeCount(finalCount);
      onLikeChange?.(post._id, res.liked, finalCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    }
  };

  return (
    <div onClick={onClick} className="cursor-pointer relative w-full h-full overflow-hidden group" style={{ display: "block" }}>
      {isVideo ? (
        <video
          ref={videoRef}
          src={post.media_url}
          muted
          loop
          playsInline
          className="w-full h-full object-cover transition-opacity duration-200"
          style={{ opacity: 0.8 }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
        />
      ) : (
        <img
          src={post.media_url}
          alt={post.title || "Post"}
          className="w-full h-full object-cover transition-opacity duration-200"
          style={{ opacity: 0.8 }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
        />
      )}

      {/* Gradient overlay mimicking hover from previous iterations */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "24px 12px 12px",
          background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
          display: "flex",
          gap: 12,
          color: "#fff",
          fontFamily: "'Space Mono', monospace",
          fontSize: 12,
          pointerEvents: "none",
        }}
      >
        <motion.button
          type="button"
          onClick={handleLikeClick}
          whileTap={{ scale: 0.86 }}
          animate={pulsing ? { scale: [1, 1.22, 1] } : { scale: 1 }}
          transition={{ duration: 0.28 }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: "transparent",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            fontFamily: "'Space Mono', monospace",
            fontSize: 12,
            padding: 0,
            pointerEvents: "auto",
          }}
          aria-label={isLoggedIn ? (liked ? "Unlike" : "Like") : "Like preview"}
        >
          <Heart
            size={14}
            fill={liked ? "#fff" : "none"}
            style={{ filter: pulsing ? "drop-shadow(0 0 8px rgba(255,255,255,0.9))" : "none" }}
          />
          {likeCount}
        </motion.button>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <MessageCircle size={14} /> {post.suggestion_count || 0}
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN PAGE
// Works for both logged-out visitors and logged-in users:
//  - getUserById() always runs (public profile data).
//  - getMe() is attempted separately and silently fails for
//    logged-out visitors (isLoggedIn -> false), so the rest of
//    the page renders exactly as before for anonymous traffic.
//  - When logged in, the navbar gets the real user, and posts can
//    show "liked" state / real like toggling.
// ─────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { id } = useParams();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [shareOpen, setShareOpen] = useState(false);

  // Optional auth — never blocks the public profile from loading.
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    if (!id) return;

    async function fetchUser() {
      try {
        const res = await getUserById(id as string);
        setUser(res.user);
        setPosts(res.posts || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    async function fetchMe() {
      try {
        const me = await getMe();
        const meData = me?.user || me;
        if (meData) {
          setCurrentUser(meData);
          setIsLoggedIn(true);
          const myId = meData?._id || meData?.id;
          if (myId && String(myId) === String(id)) {
            setIsOwnProfile(true);
          }
        }
      } catch {
        // Not logged in — totally fine, page stays public.
        setIsLoggedIn(false);
      }
    }

    fetchUser();
    fetchMe();
  }, [id]);

  const handlePostLikeChange = (postId: string, liked: boolean, likeCount: number) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, liked, like_count: likeCount } : p))
    );
    setSelectedPost((prev: any) =>
      prev && prev._id === postId ? { ...prev, liked, like_count: likeCount } : prev
    );
  };

  const totalLikes = posts.reduce((s, p) => s + (p.like_count || 0), 0);
  const totalScore = user?.total_score ?? 0;
  const onRadar = user?.is_hiring_listed && user?.show_on_hiring_page;
  const userId = user?._id || user?.id || (id as string);

  return (
    <>
      <style>{GLOBAL_STYLE}</style>

      <div className="edz-root">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div className="lg:ml-72 flex flex-col min-h-screen">
          <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={isLoggedIn ? currentUser : null} />

          {/* Aggressive Infinite Ticker */}
          <div className="edz-ticker">
            <span className="edz-ticker-inner">
              ★ EDITORZZZ — NO POLISH. NO FLUFF. JUST RESULTS. &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
              SUBMIT. GET JUDGED. GET HIRED. &nbsp;&nbsp;·&nbsp;&nbsp;
              STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
              ★ EDITORZZZ — NO POLISH. NO FLUFF. JUST RESULTS. &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
            </span>
          </div>

          <main style={{ paddingBottom: 60 }}>
            {loading ? (
              <ProfileSkeleton />
            ) : (
              <div className="edz-layout">
                {/* LEFT COLUMN: IDENTITY & COMMAND CENTER */}
                <aside className="edz-sidebar">
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    
                    {/* Profile Frame - Read Only */}
                    <div className="edz-avatar-frame">
                      <img src={user?.profile_image || "/default-avatar.png"} alt={user?.name || "Profile"} />
                    </div>

                    {/* Name & Title */}
                    <div>
                      <h1 className="edz-heading" style={{ fontSize: "clamp(28px, 4vw, 36px)", lineHeight: 1, marginBottom: 4, wordBreak: "break-word" }}>
                        {user?.name}
                      </h1>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 16, color: TOKEN.muted }}>
                          @{user?.username}
                        </span>
                        {user?.is_verified && <VerifiedTick />}
                      </div>
                    </div>

                    {/* Status Block */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {user?.employment_status === "WORKING" ? (
                        <div className="edz-badge" style={{ width: "100%", justifyContent: "center" }}>
                          <BriefcaseBusiness size={12} /> WORKING
                        </div>
                      ) : onRadar ? (
                        <div className="edz-badge-green" style={{ width: "100%", justifyContent: "center" }}>
                          AVAILABLE FOR HIRE
                        </div>
                      ) : null}

                      {isOwnProfile && (
                        <div className="edz-badge" style={{ width: "100%", justifyContent: "center", background: TOKEN.accent, color: TOKEN.fg }}>
                          THIS IS YOU
                        </div>
                      )}
                    </div>

                    {/* Bio Block */}
                    {user?.bio && (
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#333", lineHeight: 1.6, borderLeft: "3px solid #111", paddingLeft: 16, margin: "8px 0" }}>
                        {user.bio}
                      </p>
                    )}

                    {/* Skills / Expertise — only shows skills flagged true */}
                    <SkillsExpertise skills={user?.skills_expertise} />

                    {/* Action Grid (Share Only) */}
                    <div style={{ marginTop: 8 }}>
                      <button className="edz-btn-ghost" onClick={() => setShareOpen(true)}>
                        <Share2 size={14}/> SHARE PROFILE
                      </button>
                    </div>
                  </div>
                </aside>

                {/* RIGHT COLUMN: WORK & STATS */}
                <div className="edz-main-content">
                  
                  {/* Radar Banner (Read Only) */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    style={{ border: "2px solid #111", borderRadius: 8, background: onRadar ? "#fafac8" : "#fff", display: "flex", alignItems: "center", padding: "16px 24px", gap: 16 }}
                  >
                    {onRadar ? (
                      <div style={{ position: "relative", width: 28, height: 28, flexShrink: 0 }}>
                        {[0, 1, 2].map((i) => (
                          <motion.div key={i} style={{ position: "absolute", inset: 0, border: "2px solid #111", borderRadius: "50%" }}
                            animate={{ scale: [1, 2.2], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.6, ease: "easeOut" }} />
                        ))}
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Radar size={20} color="#111" />
                        </div>
                      </div>
                    ) : (
                      <EyeOff size={28} color="#888" />
                    )}
                    
                    <div style={{ flex: 1 }}>
                      <div className="edz-heading" style={{ fontSize: 16, color: onRadar ? "#111" : "#555" }}>
                        {onRadar ? "ON THE HIRING RADAR" : "NOT ON THE RADAR"}
                      </div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: onRadar ? TOKEN.muted : "#888" }}>
                        {onRadar ? (
                          <>This editor is actively listed. <span style={{ color: "#111", fontWeight: 700 }}>Don't lowball them.</span></>
                        ) : (
                          "This editor isn't listed for hire right now."
                        )}
                      </div>
                    </div>
                  </motion.div>

                  {/* Data Grid */}
                  <div className="edz-stat-grid">
                    <div className="edz-stat-cell">
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        FREQUENCY <FrequencyTooltip />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Trophy size={24} />
                        <span className="edz-heading" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1 }}>{totalScore.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="edz-stat-cell">
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted, marginBottom: 12 }}>REPUTATION</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Heart size={24} />
                        <span className="edz-heading" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1 }}>{totalLikes.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="edz-stat-cell">
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted, marginBottom: 12 }}>SUBMISSIONS</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Grid2X2 size={24} />
                        <span className="edz-heading" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1 }}>{posts.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Portfolio Grid */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "3px solid #111", paddingBottom: 12, marginBottom: 24 }}>
                      <h2 className="edz-heading" style={{ fontSize: 24 }}>PORTFOLIO</h2>
                      <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: TOKEN.muted }}>{posts.length} FILES</span>
                    </div>
                    
                    {posts.length === 0 ? (
                      <EmptyState />
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
                        {posts.map((post, i) => (
                          <motion.div key={post._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ aspectRatio: "4/5", border: "2px solid #111", borderRadius: 8, overflow: "hidden", background: "#000" }}>
                            
                            <GridItem
                              post={post}
                              onClick={() => setSelectedPost(post)}
                              isLoggedIn={isLoggedIn}
                              onLikeChange={handlePostLikeChange}
                            />
                            
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ── SHARE MODAL ───────────────────────────────── */}
        <AnimatePresence>
          {shareOpen && (
            <ShareModal
              userId={userId}
              username={user?.username || ""}
              onClose={() => setShareOpen(false)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setSelectedPost(null)}
                style={{ position: "fixed", inset: 0, background: "rgba(17,17,17,0.85)", zIndex: 200, backdropFilter: "blur(4px)" }}
              />
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                style={{ position: "fixed", inset: 0, zIndex: 201, display: "flex", alignItems: "center", justifyContent: "center", padding: "56px 14px 16px", pointerEvents: "none" }}
              >
                <button
                  onClick={() => setSelectedPost(null)}
                  aria-label="Close post"
                  style={{
                    position: "fixed",
                    top: 14,
                    right: 14,
                    zIndex: 203,
                    width: 42,
                    height: 42,
                    border: "2px solid #111",
                    borderRadius: 8,
                    background: "#f0ede8",
                    color: "#111",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    pointerEvents: "auto",
                  }}
                >
                  <X size={24} strokeWidth={3} />
                </button>
                <div style={{ position: "relative", width: "100%", maxWidth: 620, maxHeight: "calc(100dvh - 72px)", overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", pointerEvents: "auto" }}>
                  <div style={{ overflow: "visible", background: "transparent" }}>
                    <PostCard post={selectedPost} onLikeChange={isLoggedIn ? handlePostLikeChange : undefined} />
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}