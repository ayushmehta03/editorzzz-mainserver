"use client"
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import tick from "../../../public/blue.png"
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
  ChevronRight,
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
  .edz-btn {
    background: #111;
    color: #f0ede8;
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
    transition: background 0.15s, color 0.15s, transform 0.1s;
    font-size: 13px;
  }
  .edz-btn:hover { background: #f0ede8; color: #111; }
  .edz-btn:active { transform: translate(2px, 2px); }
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
    transition: background 0.15s, color 0.15s, transform 0.1s;
    font-size: 13px;
  }
  .edz-btn-ghost:hover { background: #111; color: #f0ede8; }
  .edz-btn-ghost:active { transform: translate(2px, 2px); }
  .edz-input {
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
  .edz-input:focus { background: #fafac8; border-color: #111; }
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
  .edz-card {
    background: #f0ede8;
    border: 2px solid #111;
    border-radius: 0;
  }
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
  .edz-select {
    appearance: none;
    background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 12px center;
    border: 2px solid #111;
    border-radius: 0;
    font-family: 'Space Mono', monospace;
    padding: 10px 36px 10px 12px;
    font-size: 13px;
    width: 100%;
    outline: none;
    color: #111;
    cursor: pointer;
    transition: background 0.15s;
  }
  .edz-select:focus { background-color: #fafac8; }
  .edz-heading {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #111;
  }

  /* Skill chip */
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
  .edz-skill-chip.selected {
    background: #111;
    border-color: #111;
    color: #f0ede8;
  }
  .edz-skill-chip img {
    width: 24px;
    height: 24px;
    object-fit: contain;
    border-radius: 4px;
    flex-shrink: 0;
    background: #f0ede8;
  }
  .edz-skill-chip.selected img { background: #333; }
  .edz-skill-chip .chip-label {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    flex: 1;
  }
  .edz-skill-chip .chip-check {
    width: 16px;
    height: 16px;
    background: #aaffaa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* Tool pill on profile */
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

  /* Edit modal section nav */
  .edz-section-tab {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    border-bottom: 1.5px solid #e8e4de;
    cursor: pointer;
    background: #fff;
    transition: background 0.12s;
    user-select: none;
  }
  .edz-section-tab:hover { background: #f8f6f2; }
  .edz-section-tab.active { background: #f0ede8; border-left: 3px solid #111; }
  .edz-section-tab .tab-icon {
    width: 32px;
    height: 32px;
    border: 2px solid #111;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #f0ede8;
  }
  .edz-section-tab.active .tab-icon { background: #111; }
  .edz-field-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .edz-field-label {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #555;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  @media (max-width: 640px) {
    .edz-stat-grid { grid-template-columns: 1fr 1fr; }
    .edz-stat-cell:nth-child(2) { border-right: none; }
    .edz-stat-cell:nth-child(3) { border-top: 2px solid #111; border-right: none; grid-column: 1 / -1; }
  }
`;

// ─────────────────────────────────────────────────────────────
// IMAGE CONFIRM MODAL
// ─────────────────────────────────────────────────────────────
function ImageConfirmModal({
  previewUrl,
  onConfirm,
  onCancel,
}: {
  previewUrl: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0, zIndex: 500,
        background: "rgba(17,17,17,0.9)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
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
function ShareModal({ userId, username, onClose }: { userId: string; username: string; onClose: () => void }) {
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(17,17,17,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0, y: 24 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#f0ede8", border: "3px solid #111", maxWidth: 400, width: "100%", overflow: "hidden" }}
      >
        {/* Header */}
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
          {/* Profile preview row */}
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

          {/* URL display */}
          <div style={{ marginBottom: 16 }}>
            <div className="edz-field-label" style={{ marginBottom: 8 }}>
              <Link2 size={11} /> YOUR LINK
            </div>
            <div style={{ display: "flex", border: "2px solid #111", overflow: "hidden" }}>
              <div style={{
                flex: 1, padding: "10px 12px",
                fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted,
                background: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
              }}>
                {url}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCopy}
                style={{
                  background: copied ? "#aaffaa" : "#111",
                  border: "none", borderLeft: "2px solid #111",
                  padding: "10px 16px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6,
                  fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
                  fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em",
                  color: copied ? "#111" : "#f0ede8",
                  transition: "background 0.2s, color 0.2s",
                  whiteSpace: "nowrap", flexShrink: 0,
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "COPIED!" : "COPY"}
              </motion.button>
            </div>
          </div>

          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.hint, lineHeight: 1.7, margin: 0, textAlign: "center" }}>
            Anyone with this link can view your public profile.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// EDIT PROFILE MODAL — full overlay, tabbed sections
// ─────────────────────────────────────────────────────────────
type EditTab = "identity" | "bio_status" | "skills";

function EditProfileModal({
  form,
  onChange,
  onSave,
  onClose,
  saving,
}: {
  form: any;
  onChange: (f: any) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [activeTab, setActiveTab] = useState<EditTab>("identity");

  const tabs: { id: EditTab; icon: React.ReactNode; label: string; sub: string }[] = [
    { id: "identity", icon: <User size={15} color={activeTab === "identity" ? "#f0ede8" : "#111"} />, label: "Identity", sub: "Name & username" },
    { id: "bio_status", icon: <FileText size={15} color={activeTab === "bio_status" ? "#f0ede8" : "#111"} />, label: "Bio & Status", sub: "About you" },
    { id: "skills", icon: <Wrench size={15} color={activeTab === "skills" ? "#f0ede8" : "#111"} />, label: "Skills", sub: "Tools you use" },
  ];

  const toggleSkill = (id: string) => {
    const next = form.skills.includes(id) ? form.skills.filter((s: string) => s !== id) : [...form.skills, id];
    onChange({ ...form, skills: next });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 450, background: "rgba(17,17,17,0.92)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        style={{
          width: "100%", maxWidth: 680,
          background: "#f0ede8",
          border: "3px solid #111",
          borderBottom: 0,
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* ── MODAL HEADER */}
        <div style={{
          background: "#111", padding: "0 0 0 20px",
          display: "flex", alignItems: "stretch",
          borderBottom: "3px solid #111", flexShrink: 0,
        }}>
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
            style={{
              background: "none", border: "none", borderLeft: "2px solid #333",
              padding: "0 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
              fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11,
              textTransform: "uppercase", letterSpacing: "0.08em", color: "#888",
              transition: "color 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "#f0ede8")}
            onMouseLeave={e => (e.currentTarget.style.color = "#888")}
          >
            <X size={15} /> CLOSE
          </button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* ── SIDEBAR TABS */}
          <div style={{ width: 180, borderRight: "2px solid #111", background: "#fff", flexShrink: 0, overflowY: "auto" }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <div
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "16px 14px",
                    borderBottom: "1.5px solid #e8e4de",
                    cursor: "pointer",
                    background: isActive ? "#f0ede8" : "#fff",
                    borderLeft: isActive ? "3px solid #111" : "3px solid transparent",
                    transition: "all 0.12s",
                    userSelect: "none",
                  }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "#f8f6f2"; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "#fff"; }}
                >
                  <div style={{
                    width: 32, height: 32, border: "2px solid #111",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: isActive ? "#111" : "#f0ede8", flexShrink: 0,
                    transition: "background 0.12s",
                  }}>
                    {/* Re-render icon with correct color */}
                    {tab.id === "identity" && <User size={14} color={isActive ? "#f0ede8" : "#111"} />}
                    {tab.id === "bio_status" && <FileText size={14} color={isActive ? "#f0ede8" : "#111"} />}
                    {tab.id === "skills" && <Wrench size={14} color={isActive ? "#f0ede8" : "#111"} />}
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#111" }}>
                      {tab.label}
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: TOKEN.hint, marginTop: 2 }}>
                      {tab.sub}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Skills count indicator */}
            {form.skills.length > 0 && (
              <div style={{ padding: "12px 14px", borderBottom: "1.5px solid #e8e4de" }}>
                <div className="edz-badge" style={{ fontSize: 9, padding: "4px 8px" }}>
                  {form.skills.length} TOOL{form.skills.length !== 1 ? "S" : ""} SELECTED
                </div>
              </div>
            )}
          </div>

          {/* ── CONTENT PANE */}
          <div style={{ flex: 1, overflowY: "auto", padding: "28px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
            <AnimatePresence mode="wait">
              {activeTab === "identity" && (
                <motion.div
                  key="identity"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: "flex", flexDirection: "column", gap: 20 }}
                >
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>
                      Who are you?
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>
                      Your name and handle are how people find and remember you.
                    </div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><User size={10} /> FULL NAME</label>
                    <input
                      className="edz-input"
                      value={form.name}
                      onChange={(e) => onChange({ ...form, name: e.target.value })}
                      placeholder="Your real name"
                    />
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label">@ USERNAME</label>
                    <div style={{ position: "relative" }}>
                      <span style={{
                        position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                        fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.hint, pointerEvents: "none"
                      }}>@</span>
                      <input
                        className="edz-input"
                        value={form.username}
                        onChange={(e) => onChange({ ...form, username: e.target.value })}
                        placeholder="yourhandle"
                        style={{ paddingLeft: 24 }}
                      />
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint }}>
                      editorzzz.com/user/... uses your account ID, not this handle.
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "bio_status" && (
                <motion.div
                  key="bio_status"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: "flex", flexDirection: "column", gap: 20 }}
                >
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>
                      Your story
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>
                      Keep it raw. Recruiters read this.
                    </div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><FileText size={10} /> BIO</label>
                    <textarea
                      className="edz-input"
                      value={form.bio}
                      onChange={(e) => onChange({ ...form, bio: e.target.value })}
                      rows={5}
                      placeholder="What you do, what you've made, what you're about."
                      style={{ resize: "vertical", lineHeight: 1.7 }}
                    />
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint }}>
                      {form.bio.length} chars
                    </div>
                  </div>

                  <div className="edz-field-group">
                    <label className="edz-field-label"><Briefcase size={10} /> CURRENT STATUS</label>
                    <select
                      className="edz-select"
                      value={form.employment_status}
                      onChange={(e) => onChange({ ...form, employment_status: e.target.value })}
                    >
                      <option value="WORKING">Currently working</option>
                      <option value="OPEN_TO_WORK">Open to work</option>
                    </select>
                  </div>

                  {/* Status preview */}
                  <div style={{ border: "1.5px dashed #ccc", padding: "14px 16px", background: "#fff" }}>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      PREVIEW
                    </div>
                    {form.employment_status === "WORKING" ? (
                      <div className="edz-badge" style={{ fontSize: 10 }}>
                        <BriefcaseBusiness size={11} /> WORKING
                      </div>
                    ) : (
                      <div className="edz-badge-green" style={{ fontSize: 10 }}>
                        <span style={{ width: 7, height: 7, background: "#aaffaa", borderRadius: "50%", display: "inline-block" }} />
                        AVAILABLE FOR HIRE
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === "skills" && (
                <motion.div
                  key="skills"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: "flex", flexDirection: "column", gap: 20 }}
                >
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>
                      Your skills
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: TOKEN.muted }}>
                      Select every tool you actually use. This shows on your profile.
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
                    {EDITING_TOOLS.map((tool) => {
                      const isSelected = form.skills.includes(tool.id);
                      return (
                        <motion.div
                          key={tool.id}
                          whileTap={{ x: 1, y: 1 }}
                          className={`edz-skill-chip${isSelected ? " selected" : ""}`}
                          onClick={() => toggleSkill(tool.id)}
                        >
                          <img src={tool.logo} alt={tool.label} />
                          <span className="chip-label" style={{ color: isSelected ? "#f0ede8" : "#111" }}>
                            {tool.label}
                          </span>
                          {isSelected && (
                            <div className="chip-check">
                              <Check size={9} color="#111" strokeWidth={3} />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  {form.skills.length > 0 && (
                    <div style={{ borderTop: "1.5px solid #ddd", paddingTop: 16 }}>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                        SELECTED ({form.skills.length})
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {EDITING_TOOLS.filter(t => form.skills.includes(t.id)).map(tool => (
                          <div key={tool.id} style={{ display: "flex", alignItems: "center", gap: 5, background: "#111", color: "#f0ede8", padding: "4px 10px 4px 6px", fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            <img src={tool.logo} alt={tool.label} style={{ width: 14, height: 14, borderRadius: 2, objectFit: "contain", background: "#333" }} />
                            {tool.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── FOOTER / SAVE */}
        <div style={{
          borderTop: "2px solid #111", padding: "16px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#f0ede8", flexShrink: 0, gap: 12,
        }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: TOKEN.hint }}>
            All sections saved together.
          </div>
          <motion.button
            whileTap={{ x: 2, y: 2 }}
            onClick={onSave}
            disabled={saving}
            className="edz-btn"
            style={{ padding: "12px 28px", fontSize: 13, opacity: saving ? 0.7 : 1 }}
          >
            <Save size={14} />
            {saving ? "SAVING..." : "SAVE CHANGES"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// SKILLS DISPLAY (profile view)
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
      style={{ maxWidth: 720, margin: "0 auto", borderTop: "2px solid #111", padding: "20px 24px", background: "#f0ede8" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div className="edz-heading" style={{ fontSize: 11, letterSpacing: "0.12em", color: TOKEN.muted }}>SKILLS</div>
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
export default function MyProfilePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Image states
  const fileRef = useRef<HTMLInputElement>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<any>(null);
  const [confirmImage, setConfirmImage] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
    employment_status: "OPEN_TO_WORK",
    show_on_hiring_page: false,
    is_hiring_listed: false,
    is_verified:false,
    profile_image: "",
    skills: [] as string[],
  });

  const [totalScore, setTotalScore] = useState<number>(0);
  const [onRadar, setonRadar] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const profile = await getMyProfile();
        const postsRes = await getMyPosts();
        const u = profile.user || profile;
        setUser(u);
        setPosts(postsRes.posts || []);
        setTotalScore(u.total_score ?? profile.total_score ?? 0);
        setonRadar(u.is_hiring_listed);
        setForm({
          name: u.name || "",
          username: u.username || "",
          bio: u.bio || "",
          employment_status: u.employment_status || "OPEN_TO_WORK",
          show_on_hiring_page: u.show_on_hiring_page || false,
          is_hiring_listed: u.is_hiring_listed || false,
          is_verified:u.is_verified||false,
          profile_image: u.profile_image || "",
          skills: u.skills || [],
        });
      } finally {
        setLoading(false);
      }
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
    setForm((prev) => ({ ...prev, show_on_hiring_page: newState }));
    await saveProfile({ show_on_hiring_page: newState });
  };

  if (loading) return <EditorzzzLoader />;

  const totalLikes = posts.reduce((s, p) => s + (p.like_count || 0), 0);
  const userId = user?._id || user?.id || "";

  return (
    <>
      <style>{GLOBAL_STYLE}</style>
      <div className="edz-root">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div style={{ marginLeft: 0 }} className="lg:ml-72 flex flex-col min-h-screen">
          <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />

          <div className="edz-ticker">
            <span className="edz-ticker-inner">
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
              SUBMIT. GET JUDGED. GET HIRED. &nbsp;&nbsp;·&nbsp;&nbsp;
              NO POLISH. NO FLUFF. JUST RESULTS. &nbsp;&nbsp;·&nbsp;&nbsp;
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
            </span>
          </div>

          <main style={{ padding: "0 0 60px 0" }}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="edz-card"
              style={{ maxWidth: 720, margin: "32px auto 0", borderLeft: 0, borderRight: 0, borderTop: "3px solid #111" }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 24px 0", gap: 16 }}>
                {/* Avatar */}
                <div style={{ position: "relative" }}>
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    style={{ width: 104, height: 104, border: "4px solid #111", overflow: "hidden", position: "relative", cursor: "pointer" }}
                    onClick={() => fileRef.current?.click()}
                  >
                    <img
                      src={form.profile_image || "/default-avatar.png"}
                      key={form.profile_image}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      style={{ position: "absolute", inset: 0, background: "rgba(17,17,17,0.72)", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                      <Camera color="#f0ede8" size={22} />
                    </motion.div>
                  </motion.div>
                  <input type="file" hidden accept="image/*" ref={fileRef} onChange={handleImageUpload} />
                </div>

                <div style={{ textAlign: "center" }}>
  <div className="edz-heading" style={{ fontSize: "clamp(20px, 5vw, 30px)", lineHeight: 1.1 }}>
    {form.name}
  </div>
<div style={{ textAlign: "center" }}>
  <div 
    style={{ 
      color: TOKEN.muted, 
      fontFamily: "'Space Mono', monospace", 
      fontSize: "clamp(16px, 4vw, 22px)",            
      fontWeight: 500,          
      marginTop: 6, 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      flexWrap: "wrap",         
      gap: 4                    
    }}
  >
    <span>@{form.username}</span> 
    
    {form.is_verified && (
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 15,
          delay: 0.1 
        }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }} // 👈 Added custom active touch gesture feedback for mobile taps
        style={{ display: "flex", alignItems: "center", flexShrink: 0 }}
      >
        <div style={{ 
          // 👈 Fluid sizing for the image container to precisely match the text's scale
          width: "clamp(18px, 4.2vw, 24px)", 
          height: "clamp(18px, 4.2vw, 24px)", 
          position: "relative" 
        }}>
          <Image
            src={tick} 
            alt="Verified" 
            fill // 👈 Tells Next.js to cleanly fill the fluid wrapper layout container
            sizes="(max-width: 768px) 18px, 24px"
            style={{ objectFit: "contain" }} 
          />
        </div>
      </motion.div>
    )}
  </div>
</div>
</div>
                {/* Status badge */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  {form.employment_status === "WORKING" ? (
                    <motion.div className="edz-badge" animate={{ opacity: [1, 0.7, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                      <BriefcaseBusiness size={11} /> WORKING
                    </motion.div>
                  ) : form.employment_status === "OPEN_TO_WORK" && form.show_on_hiring_page ? (
                    <div className="edz-badge-green">
                      <motion.span style={{ display: "inline-block", width: 7, height: 7, background: "#aaffaa", borderRadius: "50%" }}
                        animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} />
                      AVAILABLE FOR HIRE
                    </div>
                  ) : null}
                </div>

                {/* Bio */}
                {form.bio && (
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.muted, textAlign: "center", maxWidth: 480, lineHeight: 1.7, borderTop: "1.5px solid #111", borderBottom: "1.5px solid #111", padding: "12px 0", width: "100%", margin: 0 }}>
                    {form.bio}
                  </p>
                )}

                {/* CTA row */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", paddingBottom: 24 }}>
                  {/* Edit Profile */}
                  <motion.button whileTap={{ x: 2, y: 2 }} className="edz-btn" onClick={() => setEditOpen(true)}>
                    <Pencil size={14} /> EDIT PROFILE
                  </motion.button>

                  {/* Share Profile */}
                  <motion.button
                    whileTap={{ x: 2, y: 2 }}
                    className="edz-btn-ghost"
                    onClick={() => setShareOpen(true)}
                    style={{ gap: 8 }}
                  >
                    <Share2 size={14} /> SHARE
                  </motion.button>

                  {/* Hire Me toggle */}
                  {form.is_hiring_listed && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, border: "2px solid #111", padding: "8px 14px", background: "#f0ede8" }}>
                      <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: TOKEN.muted }}>HIRE ME</span>
                      <motion.button
                        whileTap={{ x: 2, y: 2 }}
                        onClick={toggleHiring}
                        style={{ width: 52, height: 28, border: "2px solid #111", borderRadius: 0, position: "relative", cursor: "pointer", background: form.show_on_hiring_page ? "#111" : "#f0ede8", transition: "background 0.2s", padding: 0 }}
                      >
                        <motion.div
                          animate={{ x: form.show_on_hiring_page ? 24 : 2 }}
                          transition={{ type: "spring", stiffness: 300, damping: 24 }}
                          style={{ position: "absolute", top: 2, width: 20, height: 20, background: form.show_on_hiring_page ? "#f0ede8" : "#111" }}
                        />
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* ── STATS GRID */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="edz-stat-grid"
              style={{ maxWidth: 720, margin: "0 auto", borderLeft: 0, borderRight: 0 }}
            >
              <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Trophy size={18} color="#111" /></div>
                <div className="edz-heading" style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}>
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                    {totalScore.toLocaleString()}
                  </motion.span>
                </div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: TOKEN.muted, marginTop: 4 }}>
                  TOTAL FREQUENCY
                </div>
                <FrequencyTooltip />
              </div>
              <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Heart size={18} color="#111" /></div>
                <div className="edz-heading" style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}>{totalLikes.toLocaleString()}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: TOKEN.muted, marginTop: 4 }}>TOTAL LIKES</div>
              </div>
              <div className="edz-stat-cell" style={{ borderTop: "2px solid #111" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Grid2X2 size={18} color="#111" /></div>
                <div className="edz-heading" style={{ fontSize: "clamp(22px, 5vw, 34px)", lineHeight: 1 }}>{posts.length}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: TOKEN.muted, marginTop: 4 }}>SUBMISSIONS</div>
              </div>
            </motion.div>

            {/* ── SKILLS DISPLAY */}
            <SkillsDisplay skillIds={form.skills} />

            {/* ── RADAR STATUS */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              style={{ maxWidth: 720, margin: "0 auto", marginTop: "10px", borderTop: "2px solid #111" }}
            >
              {onRadar ? (
                <div style={{ background: "#f0ede8", borderBottom: "2px solid #111", padding: "20px 24px", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                  <div style={{ position: "relative", width: 44, height: 44, flexShrink: 0 }}>
                    {[0, 1, 2].map((i) => (
                      <motion.div key={i} style={{ position: "absolute", inset: 0, border: "2px solid #111", borderRadius: "50%" }}
                        animate={{ scale: [1, 2.2], opacity: [0.8, 0] }}
                        transition={{ repeat: Infinity, duration: 2, delay: i * 0.6, ease: "easeOut" }} />
                    ))}
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Radar size={22} color="#111" />
                    </div>
                  </div>
                  <div>
                    <div className="edz-heading" style={{ fontSize: "clamp(13px, 3vw, 16px)", marginBottom: 4 }}>ON THE HIRING RADAR</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#555", lineHeight: 1.6 }}>
                      You're listed on the hiring page, champ. Recruiters can find you.<br />
                      <span style={{ color: "#111", fontWeight: 700 }}>Don't sell yourself short.</span>
                    </div>
                  </div>
                  <div style={{ marginLeft: "auto" }} className="edz-badge-green">
                    <motion.span style={{ display: "inline-block", width: 6, height: 6, background: "#aaffaa", borderRadius: "50%" }}
                      animate={{ scale: [1, 1.6, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} />
                    LIVE
                  </div>
                </div>
              ) : (
                <div style={{ background: "#f0ede8", borderBottom: "2px solid #111", padding: "20px 24px", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", opacity: 0.7 }}>
                  <div style={{ width: 44, height: 44, border: "2px dashed #888", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <EyeOff size={20} color="#888" />
                  </div>
                  <div>
                    <div className="edz-heading" style={{ fontSize: "clamp(13px, 3vw, 16px)", marginBottom: 4, color: "#555" }}>NOT ON THE RADAR</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#888", lineHeight: 1.6 }}>
                      This editor isn't listed for hire right now.<br />
                      Check back later — good ones don't stay hidden long.
                    </div>
                  </div>
                  <div style={{ marginLeft: "auto" }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#888", border: "1.5px dashed #888", padding: "6px 12px" }}>
                      UNLISTED
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* ── SUBMISSIONS */}
            <div style={{ maxWidth: 720, margin: "40px auto 0", padding: "0 0 40px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid #111", paddingBottom: 12, marginBottom: 20, paddingLeft: 4, paddingRight: 4 }}>
                <div className="edz-heading" style={{ fontSize: "clamp(14px, 3vw, 18px)" }}>MY SUBMISSIONS</div>
                <div className="edz-badge">{posts.length} TOTAL</div>
              </div>
              {posts.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ border: "2px dashed #111", padding: "48px 24px", textAlign: "center" }}>
                  <div className="edz-heading" style={{ fontSize: 20, marginBottom: 8 }}>NO SUBMISSIONS YET</div>
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: TOKEN.muted }}>Stop waiting. Submit something. Get judged.</p>
                </motion.div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(160px, 100%), 1fr))", gap: 2 }}>
                  {posts.map((post, i) => (
                    <motion.div key={post._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04, duration: 0.25 }}>
                      <GridItem post={post} onClick={() => setSelectedPost(post)} />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>

        {/* ── CROPPER MODAL */}
        <AnimatePresence>
          {cropImage && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: "fixed", inset: 0, zIndex: 300, background: "#111", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16 }}>
              <div style={{ position: "relative", width: "100%", maxWidth: 480, aspectRatio: "1", overflow: "hidden", border: "3px solid #f0ede8" }}>
                <Cropper image={cropImage} crop={crop} zoom={zoom} aspect={1}
                  onCropChange={setCrop} onZoomChange={setZoom}
                  onCropComplete={(_, area) => setCroppedArea(area)} />
              </div>
              <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
                <button onClick={() => setCropImage(null)} className="edz-btn-ghost"
                  style={{ background: "transparent", color: "#f0ede8", borderColor: "#f0ede8" }}>CANCEL</button>
                <button onClick={handleCropDone} className="edz-btn">CROP PHOTO</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── IMAGE CONFIRM */}
        <AnimatePresence>
          {confirmImage && (
            <ImageConfirmModal previewUrl={confirmImage} onConfirm={handleConfirmUpload} onCancel={() => { setConfirmImage(null); setCroppedBlob(null); }} />
          )}
        </AnimatePresence>

        {/* ── EDIT PROFILE MODAL */}
        <AnimatePresence>
          {editOpen && (
            <EditProfileModal
              form={form}
              onChange={setForm}
              onSave={() => saveProfile()}
              onClose={() => setEditOpen(false)}
              saving={saving}
            />
          )}
        </AnimatePresence>

        {/* ── SHARE MODAL */}
        <AnimatePresence>
          {shareOpen && (
            <ShareModal userId={userId} username={form.username} onClose={() => setShareOpen(false)} />
          )}
        </AnimatePresence>

        {/* ── POST MODAL */}
        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setSelectedPost(null)}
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

// ─────────────────────────────────────────────────────────────
// FREQUENCY TOOLTIP
// ─────────────────────────────────────────────────────────────
function FrequencyTooltip() {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<any>(null);
  const show = () => { clearTimeout(timerRef.current); setVisible(true); };
  const hide = () => { timerRef.current = setTimeout(() => setVisible(false), 120); };

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
        style={{ background: "none", border: "none", padding: "2px 4px", cursor: "pointer", display: "flex", alignItems: "center", lineHeight: 1 }}
        aria-label="What is Frequency?">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
        </svg>
      </motion.button>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onMouseEnter={show} onMouseLeave={hide}
            style={{ position: "absolute", bottom: "calc(100% + 12px)", left: "50%", transform: "translateX(-50%)", width: 280, background: "#f0ede8", border: "2px solid #111", padding: "16px 18px", zIndex: 999, pointerEvents: "auto" }}>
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
                <div key={i} style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: i >= 9 ? "#111" : "#555", fontWeight: i >= 9 ? 700 : 400, lineHeight: 1.6 }}>{line}</div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GRID ITEM
// ─────────────────────────────────────────────────────────────
function GridItem({ post, onClick }: any) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = post.media_url?.includes("/video/upload/") || /\.(mp4|webm|mov|m4v)$/i.test(post.media_url || "");

  useEffect(() => {
    if (!isVideo) return;
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.6 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [isVideo]);

  return (
    <div onClick={onClick} className="cursor-pointer relative w-full h-full overflow-hidden">
      {isVideo ? (
        <video ref={videoRef} src={post.media_url} muted loop playsInline className="w-full h-full object-cover" />
      ) : (
        <img src={post.media_url} alt={post.title || "Post"} className="w-full h-full object-cover" />
      )}
      <motion.div initial={{ opacity: 0 }} whileHover={{ opacity: 1 }}
        style={{ position: "absolute", inset: 0, background: "rgba(17,17,17,0.72)", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, color: "#f0ede8", fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: 13 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Heart size={16} fill="#f0ede8" color="#f0ede8" /> {post.like_count || 0}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <MessageCircle size={16} color="#f0ede8" /> {post.suggestion_count || 0}
        </div>
      </motion.div>
    </div>
  );
}
