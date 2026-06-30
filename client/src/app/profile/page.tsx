"use client"
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import tick from "../../../public/blue.png";
import Cropper from "react-easy-crop";
import { toast } from "sonner";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import PostCard from "@/components/PostCard";
import EditorzzzLoader from "@/components/EditorzzzLoader";
import { getMyProfile, getMyPosts, updateProfile } from "@/lib/api";
import { uploadProfileImage } from "@/lib/cloudinary";
import { EDITING_TOOLS } from "@/lib/tools";
import {
  BriefcaseBusiness,
  Camera,
  Heart,
  MessageCircle,
  X,
  Save,
  Pencil,
  Trophy,
  Grid2X2,
  Radar,
  EyeOff,
  Check,
  Share2,
  Copy,
  Link2,
  User,
  FileText,
  Briefcase,
  Wrench,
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
    border-radius: 0;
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

  /* Inputs */
  .edz-input, .edz-select, .edz-textarea {
    background: #fff;
    border: 2px solid #111;
    border-radius: 0;
    font-family: 'Space Mono', monospace;
    padding: 10px 12px;
    font-size: 13px;
    width: 100%;
    outline: none;
    color: #111;
    transition: background 0.15s, border-color 0.15s;
  }
  .edz-input:focus, .edz-select:focus, .edz-textarea:focus { background: #fafac8; border-color: #111; }
  .edz-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    cursor: pointer;
  }

  /* Badges */
  .edz-badge, .edz-badge-green {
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

  /* Skills Cloud */
  .edz-tool-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    border: 2px solid #111;
    padding: 6px 12px;
    background: #fff;
    cursor: default;
  }
  .edz-tool-pill img {
    width: 16px; height: 16px; object-fit: contain; flex-shrink: 0;
  }
  .edz-tool-pill span {
    font-family: 'Space Mono', monospace; font-size: 10px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.06em; color: #111;
  }
  
  .edz-skill-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 2px solid #ddd;
    padding: 10px 12px;
    cursor: pointer;
    background: #fff;
    transition: all 0.15s;
    position: relative;
    user-select: none;
  }
  .edz-skill-chip:hover { border-color: #111; background: #f0ede8; }
  .edz-skill-chip.selected { background: #111; border-color: #111; color: #f0ede8; }
  .edz-skill-chip img { width: 24px; height: 24px; object-fit: contain; border-radius: 4px; flex-shrink: 0; background: #f0ede8; }
  .edz-skill-chip.selected img { background: #333; }
  .edz-skill-chip .chip-label { font-family: 'Space Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; flex: 1; }
  .edz-skill-chip .chip-check { width: 16px; height: 16px; background: #aaffaa; border-radius: 50%; display: flex; alignItems: center; justify-content: center; flex-shrink: 0; }

  .edz-field-group { display: flex; flex-direction: column; gap: 6px; }
  .edz-field-label { font-family: 'Space Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #555; display: flex; align-items: center; gap: 6px; }

  /* Profile Frame */
  .edz-avatar-frame {
    width: 100%;
    aspect-ratio: 1;
    border: 3px solid #111;
    position: relative;
    overflow: hidden;
    background: #fff;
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
`;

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
// IMAGE CONFIRM MODAL
// ─────────────────────────────────────────────────────────────
function ImageConfirmModal({ previewUrl, onConfirm, onCancel }: any) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 600, background: "rgba(17,17,17,0.9)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.88, opacity: 0, y: 20 }}
        style={{ background: "#f0ede8", border: "3px solid #111", maxWidth: 340, width: "100%", overflow: "hidden" }}
      >
        <div style={{ background: "#111", padding: "12px 18px", display: "flex", alignItems: "center", gap: 8 }}>
          <Camera size={13} color="#f0ede8" />
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "#f0ede8" }}>
            USE THIS PHOTO?
          </span>
        </div>
        <div style={{ padding: "28px 24px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ width: 100, height: 100, border: "4px solid #111", overflow: "hidden" }}>
            <img src={previewUrl} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: TOKEN.muted, textAlign: "center", lineHeight: 1.8, margin: 0 }}>
            Set as your profile photo?<br />
            <strong style={{ color: "#111" }}>Saves immediately — no extra steps.</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, padding: "20px 24px 24px" }}>
          <button onClick={onCancel} className="edz-btn-ghost" style={{ flex: 1, justifyContent: "center" }}>CANCEL</button>
          <button onClick={onConfirm} className="edz-btn" style={{ flex: 1, justifyContent: "center" }}>
            <Check size={13} /> YES, USE IT
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// SHARE MODAL
// ─────────────────────────────────────────────────────────────
function ShareModal({ userId, username, onClose }: any) {
  const url = `https://editorzzz.com/user/${userId}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn't copy — try manually");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(17,17,17,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.88, opacity: 0, y: 24 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#f0ede8", border: "3px solid #111", maxWidth: 400, width: "100%", overflow: "hidden" }}
      >
        <div style={{ background: "#111", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Share2 size={13} color="#f0ede8" />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "#f0ede8" }}>
              SHARE PROFILE
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 2 }}>
            <X size={16} color="#f0ede8" />
          </button>
        </div>
        <div style={{ padding: "28px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", border: "2px solid #111", background: "#fff", marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, border: "2px solid #111", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0ede8", flexShrink: 0 }}>
              <User size={16} color="#111" />
            </div>
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 13, textTransform: "uppercase" }}>@{username}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint, marginTop: 2 }}>EDITORZZZ PROFILE</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <div className="edz-badge" style={{ fontSize: 9, padding: "4px 8px" }}>PUBLIC</div>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div className="edz-field-label" style={{ marginBottom: 8 }}><Link2 size={11} /> YOUR LINK</div>
            <div style={{ display: "flex", border: "2px solid #111", overflow: "hidden" }}>
              <div style={{ flex: 1, padding: "10px 12px", fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted, background: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {url}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }} onClick={handleCopy}
                style={{ background: copied ? "#aaffaa" : "#111", border: "none", borderLeft: "2px solid #111", padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", color: copied ? "#111" : "#f0ede8", transition: "background 0.2s, color 0.2s" }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "COPIED!" : "COPY"}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// EDIT PROFILE MODAL
// ─────────────────────────────────────────────────────────────
type EditTab = "identity" | "bio_status" | "skills";

function EditProfileModal({ form, onChange, onSave, onClose, saving, onAvatarClick }: any) {
  const [activeTab, setActiveTab] = useState<EditTab>("identity");

  const toggleSkill = (id: string) => {
    const next = form.skills.includes(id) ? form.skills.filter((s: string) => s !== id) : [...form.skills, id];
    onChange({ ...form, skills: next });
  };

  const tabs: { id: EditTab; label: string; sub: string }[] = [
    { id: "identity",   label: "Identity",   sub: "Name, handle & photo" },
    { id: "bio_status", label: "Bio & Status", sub: "About you" },
    { id: "skills",     label: "Skills",       sub: "Tools you use" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 450, background: "rgba(17,17,17,0.92)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
    >
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }}
        style={{ width: "100%", maxWidth: 680, background: "#f0ede8", border: "3px solid #111", borderBottom: 0, maxHeight: "92vh", display: "flex", flexDirection: "column", overflow: "hidden" }}
      >
        <div style={{ background: "#111", padding: "0 0 0 20px", display: "flex", alignItems: "stretch", borderBottom: "3px solid #111", flexShrink: 0 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "14px 0" }}>
            <Pencil size={13} color="#f0ede8" />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.12em", color: "#f0ede8" }}>
              EDIT PROFILE
            </span>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#888", marginLeft: 4 }}>
              — {tabs.find(t => t.id === activeTab)?.label}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", borderLeft: "2px solid #333", padding: "0 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", color: "#888" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#f0ede8")}
            onMouseLeave={e => (e.currentTarget.style.color = "#888")}
          >
            <X size={15} /> CLOSE
          </button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* SIDEBAR TABS */}
          <div style={{ width: 180, borderRight: "2px solid #111", background: "#fff", flexShrink: 0, overflowY: "auto" }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <div
                  key={tab.id} onClick={() => setActiveTab(tab.id)}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 14px", borderBottom: "1.5px solid #e8e4de", cursor: "pointer", background: isActive ? "#f0ede8" : "#fff", borderLeft: isActive ? "3px solid #111" : "3px solid transparent", transition: "all 0.12s", userSelect: "none" }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "#f8f6f2"; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "#fff"; }}
                >
                  <div style={{ width: 32, height: 32, border: "2px solid #111", display: "flex", alignItems: "center", justifyContent: "center", background: isActive ? "#111" : "#f0ede8", flexShrink: 0, transition: "background 0.12s" }}>
                    {tab.id === "identity"   && <User     size={14} color={isActive ? "#f0ede8" : "#111"} />}
                    {tab.id === "bio_status" && <FileText size={14} color={isActive ? "#f0ede8" : "#111"} />}
                    {tab.id === "skills"     && <Wrench   size={14} color={isActive ? "#f0ede8" : "#111"} />}
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#111" }}>{tab.label}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: TOKEN.hint, marginTop: 2 }}>{tab.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CONTENT PANE */}
          <div style={{ flex: 1, overflowY: "auto", padding: "28px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
            <AnimatePresence mode="wait">
              {activeTab === "identity" && (
                <motion.div key="identity" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>Who are you?</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>Your name, handle, and photo are how people find you.</div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><Camera size={10} /> PROFILE PHOTO</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div
                        onClick={onAvatarClick}
                        style={{ width: 72, height: 72, border: "2px solid #111", overflow: "hidden", cursor: "pointer", position: "relative" }}
                      >
                        <img src={form.profile_image || "/default-avatar.png"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.2s" }} onMouseEnter={e => e.currentTarget.style.opacity = "1"} onMouseLeave={e => e.currentTarget.style.opacity = "0"}>
                          <Camera color="#fff" size={20} />
                        </div>
                      </div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>
                        Click the image to upload a new one.<br/>Saves immediately upon crop.
                      </div>
                    </div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><User size={10} /> FULL NAME</label>
                    <input className="edz-input" value={form.name} onChange={(e) => onChange({ ...form, name: e.target.value })} placeholder="Your real name" />
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label">@ USERNAME</label>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.hint, pointerEvents: "none" }}>@</span>
                      <input className="edz-input" value={form.username} onChange={(e) => onChange({ ...form, username: e.target.value })} placeholder="yourhandle" style={{ paddingLeft: 24 }} />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "bio_status" && (
                <motion.div key="bio_status" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>Your story</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>Keep it raw. Recruiters read this.</div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><FileText size={10} /> BIO</label>
                    <textarea className="edz-textarea" value={form.bio} onChange={(e) => onChange({ ...form, bio: e.target.value })} rows={5} placeholder="What you do, what you've made, what you're about." style={{ resize: "vertical", lineHeight: 1.7 }} />
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint }}>{form.bio.length} chars</div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><Briefcase size={10} /> CURRENT STATUS</label>
                    <select className="edz-select" value={form.employment_status} onChange={(e) => onChange({ ...form, employment_status: e.target.value })}>
                      <option value="WORKING">Currently working</option>
                      <option value="OPEN_TO_WORK">Open to work</option>
                    </select>
                  </div>
                </motion.div>
              )}

              {activeTab === "skills" && (
                <motion.div key="skills" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>Your skills</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>Select every tool you actually use.</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
                    {EDITING_TOOLS.map((tool) => {
                      const isSelected = form.skills.includes(tool.id);
                      return (
                        <motion.div key={tool.id} whileTap={{ x: 1, y: 1 }} className={`edz-skill-chip${isSelected ? " selected" : ""}`} onClick={() => toggleSkill(tool.id)}>
                          <img src={tool.logo} alt={tool.label} />
                          <span className="chip-label" style={{ color: isSelected ? "#f0ede8" : "#111" }}>{tool.label}</span>
                          {isSelected && <div className="chip-check"><Check size={9} color="#111" strokeWidth={3} /></div>}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div style={{ borderTop: "2px solid #111", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f0ede8", flexShrink: 0 }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint }}>All sections saved together.</div>
          <motion.button whileTap={{ x: 2, y: 2 }} onClick={onSave} disabled={saving} className="edz-btn" style={{ maxWidth: 200, padding: "12px 28px", fontSize: 13, opacity: saving ? 0.7 : 1 }}>
            <Save size={14} /> {saving ? "SAVING..." : "SAVE CHANGES"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN PAGE REDESIGN
// ─────────────────────────────────────────────────────────────
export default function MyProfilePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const fileRef = useRef<HTMLInputElement>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<any>(null);
  const [confirmImage, setConfirmImage] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);

  const [form, setForm] = useState({
    name: "", username: "", bio: "", employment_status: "OPEN_TO_WORK",
    show_on_hiring_page: false, is_hiring_listed: false, is_verified: false,
    profile_image: "", skills: [] as string[],
  });

  const [totalScore, setTotalScore] = useState<number>(0);
  const [onRadar, setonRadar] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const profile = await getMyProfile();
        const postsRes = await getMyPosts();
        const u = profile.user || profile;
        setUser(u); setPosts(postsRes.posts || []);
        setTotalScore(u.total_score ?? profile.total_score ?? 0);
        setonRadar(u.is_hiring_listed);
        setForm({
          name: u.name || "", username: u.username || "", bio: u.bio || "",
          employment_status: u.employment_status || "OPEN_TO_WORK",
          show_on_hiring_page: u.show_on_hiring_page || false,
          is_hiring_listed: u.is_hiring_listed || false, is_verified: u.is_verified || false,
          profile_image: u.profile_image || "", skills: u.skills || [],
        });
      } finally { setLoading(false); }
    }
    init();
  }, []);

  async function handleImageUpload(e: any) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setCropImage(URL.createObjectURL(file));
  }

  async function getCroppedBlob(imageSrc: string, cropPx: any) {
    const image = new window.Image();
    image.src = imageSrc;
    image.crossOrigin = "anonymous";
    await new Promise((res, rej) => { image.onload = res; image.onerror = rej; });
    const canvas = document.createElement("canvas");
    const w = Math.round(cropPx.width), h = Math.round(cropPx.height);
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, Math.round(cropPx.x), Math.round(cropPx.y), w, h, 0, 0, w, h);
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.95));
    if (!blob) throw new Error("Blob failed");
    return blob;
  }

  async function handleCropDone() {
    if (!cropImage || !croppedArea) return;
    try {
      const blob = await getCroppedBlob(cropImage, croppedArea);
      setCroppedBlob(blob);
      setConfirmImage(URL.createObjectURL(blob));
      setCropImage(null);
    } catch { toast.error("Failed to process image"); }
  }

  async function handleConfirmUpload() {
    if (!croppedBlob || !confirmImage) return;
    const toastId = toast.loading("Uploading photo...");
    setForm((prev) => ({ ...prev, profile_image: confirmImage }));
    setConfirmImage(null);
    try {
      const file = new File([croppedBlob], "profile.jpg", { type: "image/jpeg" });
      const cloudUrl = await uploadProfileImage(file);
      setForm((prev) => ({ ...prev, profile_image: cloudUrl }));
      setUser((prev: any) => ({ ...prev, profile_image: cloudUrl }));
      await updateProfile({
        fullName: form.name, userName: form.username, bio: form.bio,
        employmentStatus: form.employment_status, showOnHiringPage: form.show_on_hiring_page,
        profileImage: cloudUrl, skills: form.skills,
      });
      toast.success("Profile photo updated!");
    } catch { toast.error("Upload failed"); }
    finally { toast.dismiss(toastId); setCroppedBlob(null); }
  }

  async function saveProfile(updatedFields: Record<string, any> = {}) {
    const f = { ...form, ...updatedFields };
    setSaving(true);
    try {
      await updateProfile({
        fullName: f.name, userName: f.username, bio: f.bio,
        employmentStatus: f.employment_status, showOnHiringPage: f.show_on_hiring_page,
        profileImage: f.profile_image, skills: f.skills,
      });
      setForm(f);
      toast.success("Profile saved");
      const profile = await getMyProfile();
      const u = profile.user || profile;
      setUser(u);
      setForm((prev) => ({ ...prev, skills: u.skills || prev.skills }));
      setEditOpen(false);
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  }

  const toggleHiring = async () => {
    const newState = !form.show_on_hiring_page;
    setForm(prev => ({ ...prev, show_on_hiring_page: newState }));
    await updateProfile({ showOnHiringPage: newState });
    toast.success(newState ? "You are now on the radar." : "Removed from radar.");
  };

  if (loading) return <EditorzzzLoader />;

  const totalLikes = posts.reduce((s, p) => s + (p.like_count || 0), 0);
  const userId = user?._id || user?.id || "";
  const displayedSkills = EDITING_TOOLS.filter(t => form.skills.includes(t.id));

  return (
    <>
      <style>{GLOBAL_STYLE}</style>
      <div className="edz-root">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div style={{ marginLeft: 0 }} className="lg:ml-72 flex flex-col min-h-screen">
          <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />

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

          <main className="edz-layout">
            
            {/* LEFT COLUMN: IDENTITY & COMMAND CENTER */}
            <aside className="edz-sidebar">
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                
                {/* Profile Frame - No upload hover here, only picture */}
                <div className="edz-avatar-frame">
                  <img src={form.profile_image || "/default-avatar.png"} alt="Profile" />
                </div>
                
                {/* Hidden File Input for Cropper triggered from Edit Profile Modal */}
                <input type="file" hidden accept="image/*" ref={fileRef} onChange={handleImageUpload} />

                {/* Name & Title */}
                <div>
                  <h1 className="edz-heading" style={{ fontSize: "clamp(28px, 4vw, 36px)", lineHeight: 1, marginBottom: 4, wordBreak: "break-word" }}>
                    {form.name}
                  </h1>
                  {/* Clean Flexbox alignment fixes the blue tick issue */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 16, color: TOKEN.muted }}>
                      @{form.username}
                    </span>
                    {form.is_verified && <VerifiedTick />}
                  </div>
                </div>

                {/* Status Block */}
                <div style={{ display: "flex", gap: 8 }}>
                  {form.employment_status === "WORKING" ? (
                    <div className="edz-badge" style={{ width: "100%", justifyContent: "center" }}>
                      <BriefcaseBusiness size={12} /> WORKING
                    </div>
                  ) : form.employment_status === "OPEN_TO_WORK" && form.show_on_hiring_page ? (
                    <div className="edz-badge-green" style={{ width: "100%", justifyContent: "center" }}>
                      AVAILABLE FOR HIRE
                    </div>
                  ) : null}
                </div>

                {/* Bio Block */}
                {form.bio && (
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#333", lineHeight: 1.6, borderLeft: "3px solid #111", paddingLeft: 16, margin: "8px 0" }}>
                    {form.bio}
                  </p>
                )}

                {/* Action Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
                  <button className="edz-btn" onClick={() => setEditOpen(true)}><Pencil size={14}/> EDIT</button>
                  <button className="edz-btn-ghost" onClick={() => setShareOpen(true)}><Share2 size={14}/> SHARE</button>
                </div>

                {/* Skills Cloud */}
                {displayedSkills.length > 0 && (
                  <div style={{ marginTop: 16 }}>
                    <div className="edz-heading" style={{ fontSize: 12, marginBottom: 12, color: TOKEN.hint }}>ARSENAL</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {displayedSkills.map((tool) => (
                        <div key={tool.id} className="edz-tool-pill">
                          <img src={tool.logo} alt={tool.label} />
                          <span>{tool.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* RIGHT COLUMN: WORK & STATS */}
            <div className="edz-main-content">
              
              {/* Radar Banner */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                style={{ border: "3px solid #111", background: onRadar ? "#fafac8" : "#fff", display: "flex", alignItems: "center", padding: "16px 24px", gap: 16 }}
              >
                <Radar size={28} color={onRadar ? "#111" : "#888"} />
                <div style={{ flex: 1 }}>
                  <div className="edz-heading" style={{ fontSize: 16 }}>
                    {onRadar ? "ON THE RADAR" : "OFF THE RADAR"}
                  </div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>
                    {onRadar ? "Recruiters are watching. Keep your frequency high." : "You are currently hidden from the hiring pool."}
                  </div>
                </div>
                {form.is_hiring_listed && (
                  <button onClick={toggleHiring} style={{ background: onRadar ? "#111" : "#fff", border: "2px solid #111", color: onRadar ? "#fff" : "#111", padding: "8px 16px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, cursor: "pointer", textTransform: "uppercase" }}>
                    {onRadar ? "GO DARK" : "GO LIVE"}
                  </button>
                )}
              </motion.div>

              {/* Data Grid */}
              <div className="edz-stat-grid">
                <div className="edz-stat-cell">
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted, marginBottom: 12 }}>FREQUENCY</div>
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
                  <div style={{ border: "2px dashed #111", padding: "64px 24px", textAlign: "center", background: "#fff" }}>
                    <div className="edz-heading" style={{ fontSize: 20, marginBottom: 8 }}>EMPTY WORKSPACE</div>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.muted }}>Submit your work. The algorithm is waiting.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
                    {posts.map((post, i) => (
                      <motion.div key={post._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ aspectRatio: "4/5", border: "2px solid #111", background: "#000" }}>
                         <div onClick={() => setSelectedPost(post)} className="cursor-pointer relative w-full h-full overflow-hidden">
                           {post.media_url?.match(/\.(mp4|webm)$/i) ? (
                             <video src={post.media_url} muted loop playsInline className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                           ) : (
                             <img src={post.media_url} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                           )}
                           <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: 12, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", display: "flex", gap: 12, color: "#fff", fontFamily: "'Space Mono', monospace", fontSize: 12 }}>
                             <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Heart size={14} /> {post.like_count || 0}</span>
                             <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MessageCircle size={14} /> {post.suggestion_count || 0}</span>
                           </div>
                         </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>

        {/* CROPPER MODAL */}
        <AnimatePresence>
          {cropImage && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: "fixed", inset: 0, zIndex: 600, background: "#111", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16 }}>
              <div style={{ position: "relative", width: "100%", maxWidth: 480, aspectRatio: "1", overflow: "hidden", border: "3px solid #f0ede8" }}>
                <Cropper image={cropImage} crop={crop} zoom={zoom} aspect={1} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, area) => setCroppedArea(area)} />
              </div>
              <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
                <button onClick={() => setCropImage(null)} className="edz-btn-ghost" style={{ background: "transparent", color: "#f0ede8", borderColor: "#f0ede8" }}>CANCEL</button>
                <button onClick={handleCropDone} className="edz-btn">CROP PHOTO</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* IMAGE CONFIRM */}
        <AnimatePresence>
          {confirmImage && (
            <ImageConfirmModal previewUrl={confirmImage} onConfirm={handleConfirmUpload} onCancel={() => { setConfirmImage(null); setCroppedBlob(null); }} />
          )}
        </AnimatePresence>

        {/* EDIT PROFILE MODAL */}
        <AnimatePresence>
          {editOpen && (
            <EditProfileModal
              form={form}
              onChange={setForm}
              onSave={() => saveProfile()}
              onClose={() => setEditOpen(false)}
              saving={saving}
              onAvatarClick={() => fileRef.current?.click()}
            />
          )}
        </AnimatePresence>

        {/* SHARE MODAL */}
        <AnimatePresence>
          {shareOpen && (
            <ShareModal userId={userId} username={form.username} onClose={() => setShareOpen(false)} />
          )}
        </AnimatePresence>

        {/* POST MODAL */}
        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPost(null)}
                style={{ position: "fixed", inset: 0, background: "rgba(17,17,17,0.85)", zIndex: 200, backdropFilter: "blur(4px)" }} />
              <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
                style={{ position: "fixed", inset: 0, zIndex: 201, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
                <div style={{ position: "relative", width: "100%", maxWidth: 600 }}>
                  <button onClick={() => setSelectedPost(null)} style={{ position: "absolute", top: -44, right: 0, background: "none", border: "none", cursor: "pointer" }}>
                    <X size={28} color="#f0ede8" />
                  </button>
                  <div style={{ border: "3px solid #111", overflow: "hidden" }}>
                    <PostCard post={selectedPost} />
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