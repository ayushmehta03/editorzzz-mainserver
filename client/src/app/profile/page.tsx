"use client"
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
} from "lucide-react";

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
    transition: background 0.15s;
  }
  .edz-input:focus { background: #fafac8; }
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
  .edz-divider { border-bottom: 3px solid #111; }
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
  .edz-grid-item {
    aspect-ratio: 1;
    position: relative;
    overflow: hidden;
    border: 2px solid #111;
    cursor: pointer;
  }
  .edz-heading {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #111;
  }

  /* Skill chip styles */
  .edz-skill-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 2px solid #111;
    padding: 8px 12px;
    cursor: pointer;
    background: #f0ede8;
    transition: background 0.15s, color 0.15s;
    position: relative;
    user-select: none;
  }
  .edz-skill-chip:hover { background: #e8e4de; }
  .edz-skill-chip.selected {
    background: #111;
    color: #f0ede8;
  }
  .edz-skill-chip img {
    width: 22px;
    height: 22px;
    object-fit: contain;
    border-radius: 4px;
    flex-shrink: 0;
    background: #fff;
  }
  .edz-skill-chip.selected img {
    filter: brightness(1.1);
  }
  .edz-skill-chip .chip-check {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 14px;
    height: 14px;
    background: #aaffaa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Profile skill pill */
  .edz-tool-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    border: 2px solid #111;
    padding: 6px 12px 6px 8px;
    background: #fff;
    transition: background 0.15s, transform 0.1s;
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
    .edz-stat-grid {
      grid-template-columns: 1fr 1fr;
    }
    .edz-stat-cell:nth-child(2) { border-right: none; }
    .edz-stat-cell:nth-child(3) { border-top: 2px solid #111; border-right: none; grid-column: 1 / -1; }
  }
`;

// ── IMAGE CONFIRM MODAL ─────────────────────────────────────────────────────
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
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "rgba(17,17,17,0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        style={{
          background: "#f0ede8",
          border: "3px solid #111",
          maxWidth: 360,
          width: "100%",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#111",
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Camera size={14} color="#f0ede8" />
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
            UPDATE PROFILE PHOTO?
          </span>
        </div>

        {/* Preview */}
        <div style={{ padding: "24px 24px 0" }}>
          <div
            style={{
              width: 96,
              height: 96,
              border: "3px solid #111",
              overflow: "hidden",
              margin: "0 auto 16px",
            }}
          >
            <img
              src={previewUrl}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 12,
              color: TOKEN.muted,
              textAlign: "center",
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            Use this as your new profile photo?
            <br />
            <span style={{ color: "#111", fontWeight: 700 }}>
              It will save immediately.
            </span>
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 0, padding: 24, paddingTop: 20 }}>
          <button
            onClick={onCancel}
            className="edz-btn-ghost"
            style={{ flex: 1, justifyContent: "center" }}
          >
            CANCEL
          </button>
          <div style={{ width: 12 }} />
          <button
            onClick={onConfirm}
            className="edz-btn"
            style={{ flex: 1, justifyContent: "center" }}
          >
            <Check size={14} />
            YES, UPDATE
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── SKILLS SELECTOR (inside edit form) ─────────────────────────────────────
function SkillsSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string) => {
    onChange(
      selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]
    );
  };

  return (
    <div>
      <label
        style={{
          display: "block",
          fontFamily: "'Space Mono', monospace",
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: TOKEN.muted,
          marginBottom: 10,
        }}
      >
        SKILLS & TOOLS
        <span
          style={{ color: TOKEN.hint, marginLeft: 8, fontWeight: 400 }}
        >
          ({selected.length} selected)
        </span>
      </label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 8,
        }}
      >
        {EDITING_TOOLS.map((tool) => {
          const isSelected = selected.includes(tool.id);
          return (
            <motion.div
              key={tool.id}
              whileTap={{ x: 2, y: 2 }}
              className={`edz-skill-chip${isSelected ? " selected" : ""}`}
              onClick={() => toggle(tool.id)}
            >
              <img src={tool.logo} alt={tool.label} />
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: isSelected ? "#f0ede8" : "#111",
                }}
              >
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
    </div>
  );
}

// ── SKILLS DISPLAY (profile view) ──────────────────────────────────────────
function SkillsDisplay({ skillIds }: { skillIds: string[] }) {
  if (!skillIds || skillIds.length === 0) return null;

  const tools = EDITING_TOOLS.filter((t) => skillIds.includes(t.id));
  if (tools.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      style={{
        maxWidth: 720,
        margin: "0 auto",
        borderTop: "2px solid #111",
        borderBottom: "2px solid #111",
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
          style={{ fontSize: 11, letterSpacing: "0.12em", color: TOKEN.muted }}
        >
          ARSENAL
        </div>
        <div
          style={{
            flex: 1,
            height: 1,
            background: "#ccc",
          }}
        />
        <div
          className="edz-badge"
          style={{ fontSize: 9, padding: "4px 8px" }}
        >
          {tools.length} TOOL{tools.length !== 1 ? "S" : ""}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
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

// ── MAIN PAGE ───────────────────────────────────────────────────────────────
export default function MyProfilePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Cropper state
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<any>(null);

  // Confirm modal state
  const [confirmImage, setConfirmImage] = useState<string | null>(null); // blob url for preview
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
    employment_status: "OPEN_TO_WORK",
    show_on_hiring_page: false,
    is_hiring_listed: false,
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
    // Reset file input so same file can be re-selected
    e.target.value = "";
    const url = URL.createObjectURL(file);
    setCropImage(url);
  }

  async function getCroppedBlob(imageSrc: string, crop: any) {
    const image = new Image();
    image.src = imageSrc;
    image.crossOrigin = "anonymous";
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
    const canvas = document.createElement("canvas");
    const width = Math.round(crop.width);
    const height = Math.round(crop.height);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context missing");
    ctx.drawImage(image, Math.round(crop.x), Math.round(crop.y), width, height, 0, 0, width, height);
    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.95)
    );
    if (!blob) throw new Error("Blob creation failed");
    return blob;
  }

  // Step 1: after crop → show confirm modal
  async function handleCropDone() {
    if (!cropImage || !croppedArea) return;
    try {
      const blob = await getCroppedBlob(cropImage, croppedArea);
      const previewUrl = URL.createObjectURL(blob);
      setCroppedBlob(blob);
      setConfirmImage(previewUrl);
      setCropImage(null); // close cropper, open confirm
    } catch (err) {
      toast.error("Failed to process image");
    }
  }

  // Step 2: user confirms → upload and auto-save
  async function handleConfirmUpload() {
    if (!croppedBlob || !confirmImage) return;
    const toastId = toast.loading("Uploading photo...");
    // Optimistic update
    setForm((prev) => ({ ...prev, profile_image: confirmImage }));
    setConfirmImage(null);
    try {
      const file = new File([croppedBlob], "profile.jpg", { type: "image/jpeg" });
      const cloudUrl = await uploadProfileImage(file);
      // Update form + user with final URL
      setForm((prev) => ({ ...prev, profile_image: cloudUrl }));
      setUser((prev: any) => ({ ...prev, profile_image: cloudUrl }));
      // Auto-save to backend immediately
      await updateProfile({
        fullName: form.name,
        userName: form.username,
        bio: form.bio,
        employmentStatus: form.employment_status,
        showOnHiringPage: form.show_on_hiring_page,
        profileImage: cloudUrl,
        skills: form.skills,
      });
      toast.success("Profile photo updated!");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      toast.dismiss(toastId);
      setCroppedBlob(null);
    }
  }

  function handleCancelConfirm() {
    setConfirmImage(null);
    setCroppedBlob(null);
  }

  async function saveProfile(updatedFields: Record<string, any> = {}) {
    const finalForm = { ...form, ...updatedFields };
    try {
      await updateProfile({
        fullName: finalForm.name,
        userName: finalForm.username,
        bio: finalForm.bio,
        employmentStatus: finalForm.employment_status,
        showOnHiringPage: finalForm.show_on_hiring_page,
        profileImage: finalForm.profile_image,
        skills: finalForm.skills,
      });
      toast.success("Profile updated");
      const profile = await getMyProfile();
      const u = profile.user || profile;
      setUser(u);
      setForm((prev) => ({ ...prev, skills: u.skills || prev.skills }));
      setEditing(false);
    } catch {
      toast.error("Update failed");
    }
  }

  const toggleHiring = async () => {
    const newState = !form.show_on_hiring_page;
    setForm((prev) => ({ ...prev, show_on_hiring_page: newState }));
    await saveProfile({ show_on_hiring_page: newState });
  };

  if (loading) return <EditorzzzLoader />;

  const totalLikes = posts.reduce((s, p) => s + (p.like_count || 0), 0);

  return (
    <>
      <style>{GLOBAL_STYLE}</style>
      <div className="edz-root">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div style={{ marginLeft: 0 }} className="lg:ml-72 flex flex-col min-h-screen">
          <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />

          {/* TICKER */}
          <div className="edz-ticker">
            <span className="edz-ticker-inner">
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
              SUBMIT. GET JUDGED. GET HIRED. &nbsp;&nbsp;·&nbsp;&nbsp;
              NO POLISH. NO FLUFF. JUST RESULTS. &nbsp;&nbsp;·&nbsp;&nbsp;
              ★ EDITORZZZ — STOP GETTING LOWBALLED &nbsp;&nbsp;·&nbsp;&nbsp;
              YOUR WORK SPEAKS. YOUR SCORE SCREAMS. &nbsp;&nbsp;·&nbsp;&nbsp;
            </span>
          </div>

          <main style={{ padding: "0 0 60px 0" }}>
            {/* ── PROFILE HEADER ───────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="edz-card"
              style={{
                maxWidth: 720,
                margin: "32px auto 0",
                borderLeft: 0,
                borderRight: 0,
                borderTop: "3px solid #111",
              }}
            >
              {/* Avatar row */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "32px 24px 0",
                  gap: 16,
                }}
              >
                {/* Avatar */}
                <div style={{ position: "relative" }} className="group">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    style={{
                      width: 104,
                      height: 104,
                      border: "4px solid #111",
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    <img
                      src={form.profile_image || "/default-avatar.png"}
                      key={form.profile_image}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      onClick={() => fileRef.current?.click()}
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(17,17,17,0.72)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Camera color="#f0ede8" size={22} />
                    </motion.div>
                  </motion.div>
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    ref={fileRef}
                    onChange={handleImageUpload}
                  />
                </div>

                {/* Name + username */}
                <div style={{ textAlign: "center" }}>
                  <div
                    className="edz-heading"
                    style={{ fontSize: "clamp(20px, 5vw, 30px)", lineHeight: 1.1 }}
                  >
                    {form.name}
                  </div>
                  <div
                    style={{
                      color: TOKEN.muted,
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 13,
                      marginTop: 4,
                    }}
                  >
                    @{form.username}
                  </div>
                </div>

                {/* Status badges */}
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    justifyContent: "center",
                  }}
                >
                  {form.employment_status === "WORKING" ? (
                    <motion.div
                      className="edz-badge"
                      animate={{ opacity: [1, 0.7, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <BriefcaseBusiness size={11} />
                      WORKING
                    </motion.div>
                  ) : form.employment_status === "OPEN_TO_WORK" &&
                    form.show_on_hiring_page ? (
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
                </div>

                {/* Bio */}
                {form.bio && (
                  <p
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 13,
                      color: TOKEN.muted,
                      textAlign: "center",
                      maxWidth: 480,
                      lineHeight: 1.7,
                      borderTop: "1.5px solid #111",
                      borderBottom: "1.5px solid #111",
                      padding: "12px 0",
                      width: "100%",
                    }}
                  >
                    {form.bio}
                  </p>
                )}

                {/* CTA Row */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 12,
                    justifyContent: "center",
                    paddingBottom: 24,
                  }}
                >
                  <motion.button
                    whileTap={{ x: 2, y: 2 }}
                    className="edz-btn"
                    onClick={() => setEditing(!editing)}
                  >
                    {editing ? <X size={15} /> : <Pencil size={15} />}
                    {editing ? "CLOSE EDITOR" : "EDIT PROFILE"}
                  </motion.button>

                  {form.is_hiring_listed && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        border: "2px solid #111",
                        padding: "8px 14px",
                        background: "#f0ede8",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: TOKEN.muted,
                        }}
                      >
                        HIRE ME
                      </span>
                      <motion.button
                        whileTap={{ x: 2, y: 2 }}
                        onClick={toggleHiring}
                        style={{
                          width: 52,
                          height: 28,
                          border: "2px solid #111",
                          borderRadius: 0,
                          position: "relative",
                          cursor: "pointer",
                          background: form.show_on_hiring_page ? "#111" : "#f0ede8",
                          transition: "background 0.2s",
                          padding: 0,
                        }}
                      >
                        <motion.div
                          animate={{ x: form.show_on_hiring_page ? 24 : 2 }}
                          transition={{ type: "spring", stiffness: 300, damping: 24 }}
                          style={{
                            position: "absolute",
                            top: 2,
                            width: 20,
                            height: 20,
                            background: form.show_on_hiring_page ? "#f0ede8" : "#111",
                          }}
                        />
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* ── STATS GRID ───────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="edz-stat-grid"
              style={{
                maxWidth: 720,
                margin: "0 auto",
                borderLeft: 0,
                borderRight: 0,
              }}
            >
              {/* TOTAL SCORE */}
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
                    color: TOKEN.muted,
                    marginTop: 4,
                  }}
                >
                  TOTAL FREQUENCY
                </div>
                <FrequencyTooltip />
              </div>

              {/* TOTAL LIKES */}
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
                    color: TOKEN.muted,
                    marginTop: 4,
                  }}
                >
                  TOTAL LIKES
                </div>
              </div>

              {/* SUBMISSIONS */}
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
                    color: TOKEN.muted,
                    marginTop: 4,
                  }}
                >
                  SUBMISSIONS
                </div>
              </div>
            </motion.div>

            {/* ── SKILLS DISPLAY ───────────────────────────────── */}
            <SkillsDisplay skillIds={form.skills} />

            {/* ── EDIT FORM ─────────────────────────────────────── */}
            <AnimatePresence>
              {editing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{
                    maxWidth: 720,
                    margin: "0 auto",
                    overflow: "hidden",
                    borderLeft: 0,
                    borderRight: 0,
                    borderBottom: "2px solid #111",
                  }}
                >
                  <div
                    style={{
                      background: "#fff",
                      borderTop: "2px solid #111",
                      padding: "28px 24px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 20,
                    }}
                  >
                    <div
                      className="edz-heading"
                      style={{
                        fontSize: 11,
                        letterSpacing: "0.12em",
                        color: TOKEN.muted,
                        marginBottom: 0,
                      }}
                    >
                      EDIT DETAILS
                    </div>

                    {/* Name + Username */}
                    <div
                      style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
                      className="sm:grid-cols-2 grid-cols-1"
                    >
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: TOKEN.muted,
                            marginBottom: 6,
                          }}
                        >
                          FULL NAME
                        </label>
                        <input
                          className="edz-input"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: TOKEN.muted,
                            marginBottom: 6,
                          }}
                        >
                          USERNAME
                        </label>
                        <input
                          className="edz-input"
                          value={form.username}
                          onChange={(e) => setForm({ ...form, username: e.target.value })}
                          placeholder="@handle"
                        />
                      </div>
                    </div>

                    {/* Bio */}
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: TOKEN.muted,
                          marginBottom: 6,
                        }}
                      >
                        BIO
                      </label>
                      <textarea
                        className="edz-input"
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        rows={3}
                        placeholder="Raw, honest, specific."
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    {/* Status */}
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: TOKEN.muted,
                          marginBottom: 6,
                        }}
                      >
                        STATUS
                      </label>
                      <select
                        className="edz-select"
                        value={form.employment_status}
                        onChange={(e) =>
                          setForm({ ...form, employment_status: e.target.value })
                        }
                      >
                        <option value="WORKING">Working</option>
                        <option value="OPEN_TO_WORK">Open to Work</option>
                      </select>
                    </div>

                    {/* Skills selector */}
                    <SkillsSelector
                      selected={form.skills}
                      onChange={(ids) => setForm({ ...form, skills: ids })}
                    />

                    <motion.button
                      whileTap={{ x: 2, y: 2 }}
                      onClick={() => saveProfile()}
                      className="edz-btn"
                      style={{
                        width: "100%",
                        justifyContent: "center",
                        padding: "14px 0",
                        fontSize: 14,
                      }}
                    >
                      <Save size={16} />
                      SAVE ALL CHANGES
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── RADAR STATUS ──────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              style={{
                maxWidth: 720,
                margin: "0 auto",
                marginTop: "10px",
                borderTop: "2px solid #111",
              }}
            >
              {onRadar ? (
                <div
                  style={{
                    background: "#f0ede8",
                    border: "none",
                    borderBottom: "2px solid #111",
                    padding: "20px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    flexWrap: "wrap",
                  }}
                >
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
                      You're listed on the hiring page, champ. Recruiters can find you.
                      <br />
                      <span style={{ color: "#111", fontWeight: 700 }}>
                        Don't sell yourself short.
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
                      style={{ fontSize: "clamp(13px, 3vw, 16px)", marginBottom: 4, color: "#555" }}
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

            {/* ── SUBMISSIONS GRID ──────────────────────────────── */}
            <div style={{ maxWidth: 720, margin: "40px auto 0", padding: "0 0 40px" }}>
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
                <div className="edz-heading" style={{ fontSize: "clamp(14px, 3vw, 18px)" }}>
                  MY SUBMISSIONS
                </div>
                <div className="edz-badge">{posts.length} TOTAL</div>
              </div>

              {posts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    border: "2px dashed #111",
                    padding: "48px 24px",
                    textAlign: "center",
                  }}
                >
                  <div className="edz-heading" style={{ fontSize: 20, marginBottom: 8 }}>
                    NO SUBMISSIONS YET
                  </div>
                  <p
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 13,
                      color: TOKEN.muted,
                    }}
                  >
                    Stop waiting. Submit something. Get judged.
                  </p>
                </motion.div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(min(160px, 100%), 1fr))",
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
                      <GridItem post={post} onClick={() => setSelectedPost(post)} />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>

        {/* ── CROPPER MODAL ───────────────────────────────── */}
        <AnimatePresence>
          {cropImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 300,
                background: "#111",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: 480,
                  aspectRatio: "1",
                  overflow: "hidden",
                  border: "3px solid #f0ede8",
                }}
              >
                <Cropper
                  image={cropImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, area) => setCroppedArea(area)}
                />
              </div>
              <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
                <button
                  onClick={() => setCropImage(null)}
                  className="edz-btn-ghost"
                  style={{ background: "transparent", color: "#f0ede8", borderColor: "#f0ede8" }}
                >
                  CANCEL
                </button>
                <button onClick={handleCropDone} className="edz-btn">
                  CROP PHOTO
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── IMAGE CONFIRM MODAL ─────────────────────────── */}
        <AnimatePresence>
          {confirmImage && (
            <ImageConfirmModal
              previewUrl={confirmImage}
              onConfirm={handleConfirmUpload}
              onCancel={handleCancelConfirm}
            />
          )}
        </AnimatePresence>

        {/* ── POST MODAL ──────────────────────────────────── */}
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

// ── FREQUENCY TOOLTIP ───────────────────────────────────────────────────────
function FrequencyTooltip() {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<any>(null);
  const show = () => {
    clearTimeout(timerRef.current);
    setVisible(true);
  };
  const hide = () => {
    timerRef.current = setTimeout(() => setVisible(false), 120);
  };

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
          background: "none",
          border: "none",
          padding: "2px 4px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          lineHeight: 1,
        }}
        aria-label="What is Frequency?"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#888"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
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
            <div
              style={{
                position: "absolute",
                bottom: -9,
                left: "50%",
                transform: "translateX(-50%)",
                width: 14,
                height: 8,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  background: "#f0ede8",
                  border: "2px solid #111",
                  transform: "rotate(45deg)",
                  transformOrigin: "top left",
                  marginTop: -1,
                  marginLeft: 1,
                }}
              />
            </div>
            <div
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#111",
                borderBottom: "1.5px solid #111",
                paddingBottom: 8,
                marginBottom: 10,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="#111"
                stroke="#111"
                strokeWidth="1"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              WHAT IS FREQUENCY?
            </div>
            {[
              "Earned through tournaments,",
              "calculated by the algo.",
              "",
              "Higher Frequency → stronger",
              "signal on Radar.",
              "",
              "Clients find you only when",
              "you hit the threshold.",
              "",
              "You don't set it.",
              "You earn it.",
            ].map((line, i) =>
              line === "" ? (
                <div key={i} style={{ height: 6 }} />
              ) : (
                <div
                  key={i}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 11,
                    color: i >= 9 ? "#111" : "#555",
                    fontWeight: i >= 9 ? 700 : 400,
                    lineHeight: 1.6,
                  }}
                >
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

// ── GRID ITEM ───────────────────────────────────────────────────────────────
function GridItem({ post, onClick }: any) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const isVideo =
    post.media_url?.includes("/video/upload/") ||
    /\.(mp4|webm|mov|m4v)$/i.test(post.media_url || "");

  useEffect(() => {
    if (!isVideo) return;
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.6 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [isVideo]);

  return (
    <div
      onClick={onClick}
      className="cursor-pointer relative w-full h-full overflow-hidden"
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
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Heart size={16} fill="#f0ede8" color="#f0ede8" />
          {post.like_count || 0}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <MessageCircle size={16} color="#f0ede8" />
          {post.suggestion_count || 0}
        </div>
      </motion.div>
    </div>
  );
}