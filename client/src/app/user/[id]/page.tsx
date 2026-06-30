"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getUserById, getMe } from "@/lib/api";
import { EDITING_TOOLS } from "@/lib/tools";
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
} from "lucide-react";

const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

  .edz-root * { box-sizing: border-box; }
  .edz-root {
    background: #f0ede8;
    min-height: 100vh;
    font-family: 'Space Mono', monospace;
    color: #111;
  }

  .edz-heading {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #111;
  }

  .edz-badge {
    background: #111;
    color: #f0ede8;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    padding: 6px 12px;
    border-radius: 0;
    font-family: 'Space Mono', monospace;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .edz-badge-green {
    background: #111;
    color: #aaffaa;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    padding: 6px 12px;
    border-radius: 0;
    font-family: 'Space Mono', monospace;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .edz-btn-ghost {
    background: #f0ede8;
    color: #111;
    border: 2px solid #111;
    border-radius: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    cursor: pointer;
    padding: 10px 20px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: background 0.15s, color 0.15s;
    font-size: 13px;
  }
  .edz-btn-ghost:hover { background: #111; color: #f0ede8; }
  .edz-btn-ghost:active { transform: translate(2px, 2px); }

  .edz-stat-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    border: 2px solid #111;
  }
  .edz-stat-cell {
    padding: 16px;
    border-right: 2px solid #111;
    text-align: center;
  }
  .edz-stat-cell:last-child { border-right: none; }

  .edz-grid-item {
    aspect-ratio: 1;
    position: relative;
    overflow: hidden;
    border: 2px solid #111;
    cursor: pointer;
  }

  .edz-ticker {
    background: #111;
    color: #f0ede8;
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    border-top: 3px solid #111;
    border-bottom: 3px solid #111;
    overflow: hidden;
    white-space: nowrap;
    padding: 8px 0;
  }
  .edz-ticker-inner {
    display: inline-block;
    animation: ticker 18s linear infinite;
  }
  @keyframes ticker {
    0% { transform: translateX(100vw); }
    100% { transform: translateX(-100%); }
  }

  /* Tool pill */
  .edz-tool-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    border: 2px solid #111;
    padding: 7px 14px 7px 9px;
    background: #fff;
    transition: background 0.15s, transform 0.1s;
    cursor: default;
  }
  .edz-tool-pill:hover {
    background: #fafac8;
    transform: translate(-1px, -1px);
  }
  .edz-tool-pill img {
    width: 20px;
    height: 20px;
    object-fit: contain;
    border-radius: 3px;
    background: #f0ede8;
    flex-shrink: 0;
  }
  .edz-tool-pill span {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #111;
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .edz-stat-grid { grid-template-columns: 1fr 1fr; }
    .edz-stat-cell:nth-child(2) { border-right: none; }
    .edz-stat-cell:nth-child(3) {
      border-top: 2px solid #111;
      border-right: none;
      grid-column: 1 / -1;
    }
  }
`;

// ─────────────────────────────────────────────────────────────
// SHARE MODAL
// ─────────────────────────────────────────────────────────────
function ShareModal({
  userId,
  username,
  onClose,
}: {
  userId: string;
  username: string;
  onClose: () => void;
}) {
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(17,17,17,0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0, y: 24 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#f0ede8",
          border: "3px solid #111",
          maxWidth: 400,
          width: "100%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "#111",
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Share2 size={13} color="#f0ede8" />
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#f0ede8",
              }}
            >
              SHARE THIS PROFILE
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              padding: 2,
            }}
          >
            <X size={16} color="#888" />
          </button>
        </div>

        <div style={{ padding: "24px 24px 28px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 14px",
              border: "2px solid #111",
              background: "#fff",
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                border: "2px solid #111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f0ede8",
                flexShrink: 0,
              }}
            >
              <User size={15} color="#111" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: 13,
                  textTransform: "uppercase",
                }}
              >
                @{username}
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 10,
                  color: "#888",
                  marginTop: 2,
                }}
              >
                EDITORZZZ PROFILE
              </div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <div className="edz-badge" style={{ fontSize: 9, padding: "4px 8px" }}>
                PUBLIC
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#888",
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Link2 size={10} /> YOUR LINK
            </div>
            <div
              style={{ display: "flex", border: "2px solid #111", overflow: "hidden" }}
            >
              <div
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  color: "#555",
                  background: "#fff",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {url}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCopy}
                style={{
                  background: copied ? "#aaffaa" : "#111",
                  border: "none",
                  borderLeft: "2px solid #111",
                  padding: "10px 16px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: copied ? "#111" : "#f0ede8",
                  transition: "background 0.2s, color 0.2s",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "COPIED!" : "COPY"}
              </motion.button>
            </div>
          </div>

          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              color: "#888",
              lineHeight: 1.7,
              margin: 0,
              textAlign: "center",
            }}
          >
            Anyone with this link can view this profile.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// SKILLS DISPLAY
// ─────────────────────────────────────────────────────────────
function SkillsDisplay({ skillIds }: { skillIds: string[] }) {
  if (!skillIds || skillIds.length === 0) return null;
  const tools = EDITING_TOOLS.filter((t) => skillIds.includes(t.id));
  if (tools.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.4 }}
      style={{
        maxWidth: 720,
        margin: "0 auto",
        borderTop: "2px solid #111",
        padding: "20px 24px",
        background: "#f0ede8",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          className="edz-heading"
          style={{ fontSize: 11, letterSpacing: "0.12em", color: "#555" }}
        >
          ARSENAL
        </div>
        <div style={{ flex: 1, height: 1, background: "#ccc" }} />
        <div className="edz-badge" style={{ fontSize: 9, padding: "4px 8px" }}>
          {tools.length} TOOL{tools.length !== 1 ? "S" : ""}
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {tools.map((tool) => (
          <motion.div
            key={tool.id}
            className="edz-tool-pill"
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <img src={tool.logo} alt={tool.label} />
            <span>{tool.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { id } = useParams();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [shareOpen, setShareOpen] = useState(false);

  // Mirrors ContestPage's getMe() usage: find out who's currently
  // logged in (if anyone), separately from the public profile fetch.
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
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
        const meData = me.user || me;
        setCurrentUser(meData);
        setIsLoggedIn(true);

        const myId = meData?._id || meData?.id;
        if (myId && String(myId) === String(id)) {
          setIsOwnProfile(true);
        }
      } catch {
        setIsLoggedIn(false);
      }
    }

    fetchUser();
    fetchMe();
  }, [id]);

  // Single source of truth for a like change, whether it came from
  // the grid card or from PostCard inside the modal.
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

          {/* TICKER */}
          <div className="edz-ticker">
            <span className="edz-ticker-inner">
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
              SUBMIT. GET JUDGED. GET HIRED. &nbsp;&nbsp;·&nbsp;&nbsp;
              NO POLISH. NO FLUFF. JUST RESULTS. &nbsp;&nbsp;·&nbsp;&nbsp;
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
            </span>
          </div>

          <main style={{ paddingBottom: 60 }}>
            {loading ? (
              <ProfileSkeleton />
            ) : (
              <>
                {/* ── PROFILE HEADER ─────────────────────────── */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  style={{
                    maxWidth: 720,
                    margin: "32px auto 0",
                    background: "#f0ede8",
                    borderTop: "3px solid #111",
                    borderBottom: "2px solid #111",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      padding: "32px 24px 28px",
                      gap: 14,
                    }}
                  >
                    {/* Avatar */}
                    <motion.div
                      whileHover={{ scale: 1.04 }}
                      style={{
                        width: 104,
                        height: 104,
                        border: "4px solid #111",
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={user?.profile_image || "/default-avatar.png"}
                        alt={user?.name || ""}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </motion.div>

                    {/* Name + handle */}
                    <div style={{ textAlign: "center" }}>
                      <div
                        className="edz-heading"
                        style={{ fontSize: "clamp(20px, 5vw, 30px)", lineHeight: 1.1 }}
                      >
                        {user?.name}
                      </div>
                      <div
                        style={{
                          color: "#555",
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 13,
                          marginTop: 4,
                        }}
                      >
                        @{user?.username}
                      </div>
                    </div>

                    {/* Status badge */}
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        justifyContent: "center",
                      }}
                    >
                      {user?.employment_status === "WORKING" ? (
                        <motion.div
                          className="edz-badge"
                          animate={{ opacity: [1, 0.7, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          <BriefcaseBusiness size={11} />
                          WORKING
                        </motion.div>
                      ) : onRadar ? (
                        <div className="edz-badge-green">
                          <motion.span
                            style={{
                              display: "inline-block",
                              width: 7,
                              height: 7,
                              background: "#aaffaa",
                              borderRadius: "50%",
                            }}
                            animate={{ scale: [1, 1.5, 1] }}
                            transition={{ repeat: Infinity, duration: 1.2 }}
                          />
                          AVAILABLE FOR HIRE
                        </div>
                      ) : null}

                      {isOwnProfile && (
                        <div className="edz-badge" style={{ background: "#fafac8", color: "#111" }}>
                          THIS IS YOU
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    {user?.bio && (
                      <p
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 13,
                          color: "#555",
                          textAlign: "center",
                          maxWidth: 480,
                          lineHeight: 1.7,
                          borderTop: "1.5px solid #111",
                          borderBottom: "1.5px solid #111",
                          padding: "12px 0",
                          width: "100%",
                          margin: 0,
                        }}
                      >
                        {user.bio}
                      </p>
                    )}

                    {/* Share button */}
                    <motion.button
                      whileTap={{ x: 2, y: 2 }}
                      className="edz-btn-ghost"
                      onClick={() => setShareOpen(true)}
                      style={{ marginTop: 4 }}
                    >
                      <Share2 size={14} />
                      SHARE PROFILE
                    </motion.button>
                  </div>
                </motion.div>

                {/* ── STATS GRID ──────────────────────────────── */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="edz-stat-grid"
                  style={{ maxWidth: 720, margin: "0 auto", borderLeft: 0, borderRight: 0 }}
                >
                  {/* Score */}
                  <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
                      <Trophy size={18} color="#111" />
                    </div>
                    <div
                      className="edz-heading"
                      style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}
                    >
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                      >
                        {totalScore.toLocaleString()}
                      </motion.span>
                    </div>
                    <div
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "#555",
                        marginTop: 2,
                      }}
                    >
                      TOTAL FREQUENCY
                    </div>
                    <FrequencyTooltip />
                  </div>

                  {/* Likes */}
                  <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
                      <Heart size={18} color="#111" />
                    </div>
                    <div
                      className="edz-heading"
                      style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}
                    >
                      {totalLikes.toLocaleString()}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "#555",
                        marginTop: 4,
                      }}
                    >
                      TOTAL LIKES
                    </div>
                  </div>

                  {/* Submissions */}
                  <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
                      <Grid2X2 size={18} color="#111" />
                    </div>
                    <div
                      className="edz-heading"
                      style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}
                    >
                      {posts.length}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "#555",
                        marginTop: 4,
                      }}
                    >
                      SUBMISSIONS
                    </div>
                  </div>
                </motion.div>

                {/* ── SKILLS / ARSENAL ────────────────────────── */}
                <SkillsDisplay skillIds={user?.skills || []} />

                {/* ── RADAR STATUS ────────────────────────────── */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                  style={{
                    maxWidth: 720,
                    margin: "0 auto",
                    marginTop: "6px",
                    borderTop: "2px solid #111",
                  }}
                >
                  {onRadar ? (
                    <div
                      style={{
                        background: "#f0ede8",
                        borderBottom: "2px solid #111",
                        padding: "20px 24px",
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Animated radar */}
                      <div
                        style={{ position: "relative", width: 44, height: 44, flexShrink: 0 }}
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            style={{
                              position: "absolute",
                              inset: 0,
                              border: "2px solid #111",
                              borderRadius: "50%",
                            }}
                            animate={{ scale: [1, 2.2], opacity: [0.8, 0] }}
                            transition={{
                              repeat: Infinity,
                              duration: 2,
                              delay: i * 0.6,
                              ease: "easeOut",
                            }}
                          />
                        ))}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Radar size={22} color="#111" />
                        </div>
                      </div>

                      <div>
                        <div
                          className="edz-heading"
                          style={{ fontSize: "clamp(13px, 3vw, 16px)", marginBottom: 4 }}
                        >
                          ON THE HIRING RADAR
                        </div>
                        <div
                          style={{
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 11,
                            color: "#555",
                            lineHeight: 1.6,
                          }}
                        >
                          This editor is actively listed. Recruiters can find them.
                          <br />
                          <span style={{ color: "#111", fontWeight: 700 }}>
                            Don't lowball them.
                          </span>
                        </div>
                      </div>

                      <div style={{ marginLeft: "auto" }} className="edz-badge-green">
                        <motion.span
                          style={{
                            display: "inline-block",
                            width: 6,
                            height: 6,
                            background: "#aaffaa",
                            borderRadius: "50%",
                          }}
                          animate={{ scale: [1, 1.6, 1] }}
                          transition={{ repeat: Infinity, duration: 1.2 }}
                        />
                        LIVE
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        background: "#f0ede8",
                        borderBottom: "2px solid #111",
                        padding: "20px 24px",
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        flexWrap: "wrap",
                        opacity: 0.7,
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          border: "2px dashed #888",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <EyeOff size={20} color="#888" />
                      </div>
                      <div>
                        <div
                          className="edz-heading"
                          style={{
                            fontSize: "clamp(13px, 3vw, 16px)",
                            marginBottom: 4,
                            color: "#555",
                          }}
                        >
                          NOT ON THE RADAR
                        </div>
                        <div
                          style={{
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 11,
                            color: "#888",
                            lineHeight: 1.6,
                          }}
                        >
                          This editor isn't listed for hire right now.
                          <br />
                          Check back later — good ones don't stay hidden long.
                        </div>
                      </div>
                      <div style={{ marginLeft: "auto" }}>
                        <span
                          style={{
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            color: "#888",
                            border: "1.5px dashed #888",
                            padding: "6px 12px",
                          }}
                        >
                          UNLISTED
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* ── SUBMISSIONS GRID ────────────────────────── */}
                <div
                  style={{ maxWidth: 720, margin: "40px auto 0", padding: "0 0 40px" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderBottom: "3px solid #111",
                      paddingBottom: 12,
                      marginBottom: 20,
                      paddingLeft: 4,
                      paddingRight: 4,
                    }}
                  >
                    <div
                      className="edz-heading"
                      style={{ fontSize: "clamp(14px, 3vw, 18px)" }}
                    >
                      SUBMISSIONS
                    </div>
                    <div className="edz-badge">{posts.length} TOTAL</div>
                  </div>

                  {posts.length === 0 ? (
                    <EmptyState />
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(min(160px, 100%), 1fr))",
                        gap: 2,
                      }}
                    >
                      {posts.map((post, i) => (
                        <motion.div
                          key={post._id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.04, duration: 0.25 }}
                        >
                          <GridItem
                            post={post}
                            onClick={() => setSelectedPost(post)}
                            onLikeChange={handlePostLikeChange}
                          />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </>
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

        {/* ── POST MODAL ────────────────────────────────── */}
        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedPost(null)}
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(17,17,17,0.85)",
                  zIndex: 200,
                  backdropFilter: "blur(4px)",
                }}
              />
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 201,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 16,
                }}
              >
                <div style={{ position: "relative", width: "100%", maxWidth: 600 }}>
                  <button
                    onClick={() => setSelectedPost(null)}
                    style={{
                      position: "absolute",
                      top: -44,
                      right: 0,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <X size={28} color="#f0ede8" />
                  </button>
                  <div
                    style={{
                      border: "3px solid #111",
                      overflow: "hidden",
                      maxHeight: "90vh",
                      overflowY: "auto",
                    }}
                  >
                    <PostCard post={selectedPost} onLikeChange={handlePostLikeChange} />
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

// ─────────────────────────────────────────────────────────────
// GRID ITEM — real like toggle, synced with parent + modal
// ─────────────────────────────────────────────────────────────
function GridItem({
  post,
  onClick,
  onLikeChange,
}: {
  post: any;
  onClick: () => void;
  onLikeChange: (postId: string, liked: boolean, likeCount: number) => void;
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

  const handleLikeClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const prevLiked = liked;
    const prevCount = likeCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setLikeCount(nextCount);
    setPulsing(true);
    setTimeout(() => setPulsing(false), 280);

    try {
      const { toggleLike } = await import("@/lib/api");
      const res = await toggleLike(post._id);
      setLiked(res.liked);
      const finalCount = Math.max(0, prevCount + (res.liked ? 1 : -1));
      setLikeCount(finalCount);
      onLikeChange(post._id, res.liked, finalCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97, x: 2, y: 2 }}
      onClick={onClick}
      className="edz-grid-item"
    >
      {isVideo ? (
        <video
          ref={videoRef}
          src={post.media_url}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={post.media_url}
          alt={post.title || "Post"}
          className="w-full h-full object-cover"
        />
      )}
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(17,17,17,0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          color: "#f0ede8",
          fontFamily: "'Space Mono', monospace",
          fontWeight: 700,
          fontSize: 13,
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
            gap: 6,
            background: "transparent",
            border: "none",
            color: "#f0ede8",
            cursor: "pointer",
            fontFamily: "'Space Mono', monospace",
            fontWeight: 700,
            fontSize: 13,
            padding: 0,
          }}
          aria-label={liked ? "Unlike" : "Like"}
        >
          <Heart size={16} fill={liked ? "#f0ede8" : "none"} color="#f0ede8" />
          {likeCount}
        </motion.button>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <MessageCircle size={16} color="#f0ede8" />
          {post.suggestion_count || 0}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// SKELETON
// ─────────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <>
      <style>{`
        @keyframes shimmer { 0%{opacity:.4} 50%{opacity:.8} 100%{opacity:.4} }
        .sk { background: #ccc; animation: shimmer 1.4s ease-in-out infinite; }
      `}</style>
      <div
        style={{
          background: "#f0ede8",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 60,
          gap: 20,
        }}
      >
        <div className="sk" style={{ width: 104, height: 104, border: "4px solid #111" }} />
        <div className="sk" style={{ width: 200, height: 24 }} />
        <div className="sk" style={{ width: 140, height: 14 }} />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            width: "min(480px, 90vw)",
            border: "2px solid #111",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                padding: 20,
                borderRight: i < 2 ? "2px solid #111" : "none",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                alignItems: "center",
              }}
            >
              <div className="sk" style={{ width: 40, height: 32 }} />
              <div className="sk" style={{ width: 60, height: 10 }} />
            </div>
          ))}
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
    <div
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        style={{
          background: "none", border: "none", padding: "4px 4px",
          cursor: "pointer", display: "flex", alignItems: "center", lineHeight: 1,
        }}
        aria-label="What is Frequency?"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </motion.button>

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onMouseEnter={show}
            onMouseLeave={hide}
            style={{
              position: "absolute",
              bottom: "calc(100% + 12px)",
              left: "50%",
              transform: "translateX(-50%)",
              width: 280,
              background: "#f0ede8",
              border: "2px solid #111",
              padding: "16px 18px",
              zIndex: 999,
              pointerEvents: "auto",
            }}
          >
            <div style={{ position: "absolute", bottom: -9, left: "50%", transform: "translateX(-50%)", width: 14, height: 8, overflow: "hidden" }}>
              <div style={{ width: 14, height: 14, background: "#f0ede8", border: "2px solid #111", transform: "rotate(45deg)", transformOrigin: "top left", marginTop: -1, marginLeft: 1 }} />
            </div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", color: "#111", borderBottom: "1.5px solid #111", paddingBottom: 8, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="#111" stroke="#111" strokeWidth="1">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              WHAT IS FREQUENCY?
            </div>
            {["Earned through tournaments,","calculated by the algo.","","Higher Frequency → stronger","signal on Radar.","","Clients find you only when","you hit the threshold.","","You don't set it.","You earn it."].map((line, i) =>
              line === "" ? <div key={i} style={{ height: 6 }} /> : (
                <div key={i} style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: i >= 9 ? "#111" : "#555", fontWeight: i >= 9 ? 700 : 400, lineHeight: 1.6 }}>
                  {line}
                </div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        border: "2px dashed #111",
        padding: "48px 24px",
        textAlign: "center",
        background: "#f0ede8",
      }}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        style={{ display: "inline-block", marginBottom: 16 }}
      >
        <Trophy size={48} color="#111" />
      </motion.div>
      <div className="edz-heading" style={{ fontSize: 18, marginBottom: 8 }}>
        NO SUBMISSIONS YET
      </div>
      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#555", lineHeight: 1.7 }}>
        This editor hasn't submitted anything yet.
        <br />
        Good ones don't stay quiet for long.
      </p>
    </motion.div>
  );
}