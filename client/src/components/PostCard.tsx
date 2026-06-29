"use client";

import {
  Heart,
  MessageCircle,
  Flag,
  Volume2,
  VolumeX,
  X,
  Trophy,
  Send,
  User,
  Clock,
  MessageSquareQuote,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  toggleLike,
  trackView,
  getSuggestions,
  addSuggestion,
} from "@/lib/api";
import { useRouter } from "next/navigation";
import Image from "next/image";
import tick from "../../public/blue.png";

const CARD_STYLE = `
  @keyframes tick-shimmer {
    0%   { filter: brightness(1) drop-shadow(0 0 0px #4fa3ff); }
    40%  { filter: brightness(1.4) drop-shadow(0 0 7px #4fa3ffcc); }
    100% { filter: brightness(1) drop-shadow(0 0 0px #4fa3ff); }
  }
  .postcard-tick-img {
    animation: tick-shimmer 3s ease-in-out infinite;
    display: block;
    object-fit: contain;
  }
`;

const formatTimeAgo = (dateString: string) => {
  if (!dateString) return "";
  const now = new Date();
  const past = new Date(dateString);
  const seconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (seconds < 60) return `${seconds}S`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}M`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}H`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}D`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}W`;
  return `${Math.floor(days / 30)}MO`;
};

const imageSrc = (img: string) => {
  if (!img) return null;
  if (img.startsWith("http")) return img;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  return `${baseUrl}${img.startsWith("/") ? img : `/${img}`}`;
};

// ─────────────────────────────────────────────────────────────
// VERIFIED TICK
// ─────────────────────────────────────────────────────────────
function VerifiedTick() {
  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 18 }}
      whileHover={{ scale: 1.2 }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        flexShrink: 0,
        verticalAlign: "middle",
        position: "relative",
        width: 16,
        height: 16,
        marginLeft: 4,
      }}
    >
      <Image
        src={tick}
        alt="Verified"
        fill
        sizes="16px"
        className="postcard-tick-img"
        style={{ objectFit: "contain" }}
      />
    </motion.span>
  );
}

interface PostCardProps {
  post: any;
}

export default function PostCard({ post }: PostCardProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  const [liked, setLiked] = useState(post.liked || false);
  const [likes, setLikes] = useState(post.like_count || 0);
  const [muted, setMuted] = useState(true);
  const [showHeart, setShowHeart] = useState(false);
  const [openSuggestions, setOpenSuggestions] = useState(false);

  const isVideo =
    post.media_url.includes("/video/upload/") ||
    /\.(mp4|webm|mov)$/i.test(post.media_url);

  async function handleLike(forceLike = false) {
    try {
      if (forceLike && liked) return;
      const res = await toggleLike(post._id);
      setLiked(res.liked);
      setLikes((prev: number) => (res.liked ? prev + 1 : prev - 1));
    } catch {}
  }

  function handleDoubleClick() {
    if (!liked) handleLike(true);
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 500);
  }

  useEffect(() => {
    if (!isVideo || !videoRef.current || !mediaRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().catch(() => {});
          trackView(post._id);
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(mediaRef.current);
    return () => observer.disconnect();
  }, [isVideo, post._id]);

  useEffect(() => {
    document.body.style.overflow = openSuggestions ? "hidden" : "auto";
  }, [openSuggestions]);

  return (
    <>
      <style>{CARD_STYLE}</style>

      <article className="bg-[#fff] border-[3px] border-[#111111] w-full max-w-2xl mx-auto flex flex-col font-['Space_Mono',_monospace] text-[#111111] mb-8">

        {/* Brutalist Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-[3px] border-[#111111] bg-[#f0ede8]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/user/${post.user_id}`)}
              className="border-[2px] border-[#111111] hover:opacity-80 transition-none active:translate-x-[2px] active:translate-y-[2px]"
            >
              <img
                src={imageSrc(post.profile_pic) || "/fallback.jpg"}
                className="h-10 w-10 object-cover bg-[#111111]"
                alt=""
              />
            </button>

            <button
              onClick={() => router.push(`/user/${post.user_id}`)}
              className="font-bold text-sm uppercase tracking-widest hover:bg-[#111111] hover:text-[#f0ede8] px-1 transition-none flex items-center"
              style={{ gap: 0 }}
            >
              <span>{post.username}</span>
              {post.is_verified && <VerifiedTick />}
            </button>
          </div>

          <button
            onClick={() => router.push(`/report/${post._id}`)}
            className="text-[#555555] hover:text-[#111111] p-1 border-[2px] border-transparent hover:border-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none"
          >
            <Flag size={18} strokeWidth={3} />
          </button>
        </div>

        {/* Media Block */}
        <div
          ref={mediaRef}
          onDoubleClick={handleDoubleClick}
          className="relative w-full bg-[#111111] overflow-hidden cursor-pointer border-b-[3px] border-[#111111] flex items-center justify-center max-h-[80vh]"
        >
          {isVideo ? (
            <>
              <video
                ref={videoRef}
                src={post.media_url}
                autoPlay
                muted={muted}
                loop
                playsInline
                className="w-full h-auto max-h-[80vh] object-contain opacity-90"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted(!muted);
                }}
                className="absolute bottom-3 right-3 bg-[#f0ede8] text-[#111111] border-[2px] border-[#111111] p-2 hover:bg-[#111111] hover:text-[#f0ede8] transition-none z-10 active:translate-x-[2px] active:translate-y-[2px]"
              >
                {muted ? <VolumeX size={16} strokeWidth={3} /> : <Volume2 size={16} strokeWidth={3} />}
              </button>
            </>
          ) : (
            <img
              src={post.media_url}
              className="w-full h-auto max-h-[80vh] object-contain opacity-90"
              alt=""
            />
          )}

          <AnimatePresence>
            {showHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
              >
                <Heart size={120} className="text-[#f0ede8] fill-[#f0ede8] drop-shadow-[4px_4px_0_#111111]" strokeWidth={2} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tournament Info */}
        {post.tournament_title && (
          <button
            onClick={() => router.push(`/contest/${post.tournament_id}`)}
            className="block w-full text-left px-4 py-4 border-b-[3px] border-[#111111] bg-[#f0ede8] hover:bg-[#fafac8] transition-none group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="inline-flex items-center bg-[#111111] text-[#f0ede8] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] border-[2px] border-[#111111]">
                {`TOURNAMENT #${post.tournament_number}`}
              </div>
              <Trophy size={20} strokeWidth={3} className="text-[#111111]" />
            </div>
            <p className="text-xl font-['Space_Grotesk',_sans-serif] font-black uppercase text-[#111111] group-hover:underline">
              {post.tournament_title}
            </p>
          </button>
        )}

        {/* Action Bar */}
        <div className="flex items-center gap-4 px-4 py-4">
          <button
            onClick={() => handleLike()}
            className={`flex items-center gap-2 px-3 py-2 border-[2px] border-[#111111] font-bold text-sm transition-none active:translate-x-[2px] active:translate-y-[2px] ${
              liked ? "bg-[#111111] text-[#f0ede8]" : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"
            }`}
          >
            <Heart size={18} strokeWidth={3} className={liked ? "fill-[#f0ede8]" : ""} />
            <span>{likes} LIKES</span>
          </button>

          <button
            onClick={() => setOpenSuggestions(true)}
            className="flex items-center gap-2 px-3 py-2 border-[2px] border-[#111111] bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8] font-bold text-sm transition-none active:translate-x-[2px] active:translate-y-[2px]"
          >
            <MessageCircle size={18} strokeWidth={3} />
            <span>{post.suggestion_count || 0} SUGGESTIONS</span>
          </button>
        </div>

        {/* Recent Suggestions Preview */}
        {post.recent_suggestions?.length > 0 && (
          <div className="border-t-[3px] border-[#111111] bg-[#fff]">
            <div className="px-4 py-2 border-b-[2px] border-[#111111] bg-[#f0ede8]">
              <p className="text-[10px] uppercase tracking-[0.1em] font-bold text-[#555555]">
                LATEST SUGGESTIONS
              </p>
            </div>
            <div className="divide-y-[2px] divide-[#111111]">
              {post.recent_suggestions.slice(0, 2).map((s: any, idx: number) => (
                <div key={s._id || idx} className="flex gap-3 items-start p-4 hover:bg-[#fafac8] transition-colors">
                  <img
                    src={imageSrc(s.profile_image) || "/fallback.jpg"}
                    className="w-8 h-8 border-[2px] border-[#111111] object-cover shrink-0"
                    alt=""
                  />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#111111] uppercase leading-tight line-clamp-2">
                      <span className="bg-[#111111] text-[#f0ede8] px-1 mr-2">{s.username}</span>
                      {s.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Suggestion Modal Overlay */}
      <AnimatePresence>
        {openSuggestions && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpenSuggestions(false)}
              className="fixed inset-0 bg-[#111111]/90 z-[100] cursor-pointer"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-0 md:top-1/2 md:bottom-auto left-0 md:left-1/2 w-full md:w-[600px] md:-translate-x-1/2 md:-translate-y-1/2 h-[85vh] md:h-[80vh] bg-[#f0ede8] border-[3px] border-[#111111] z-[101] flex flex-col font-['Space_Mono',_monospace]"
            >
              <SuggestionSection
                submissionId={post._id}
                onClose={() => setOpenSuggestions(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── SUGGESTION MODAL CONTENT ── */

function SuggestionSection({
  submissionId,
  onClose,
}: {
  submissionId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await getSuggestions(submissionId, 1, 50);
        setSuggestions(res.suggestions || []);
      } finally {
        setIsFetching(false);
      }
    })();
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [submissionId]);

  async function handleSubmit() {
    if (!text.trim() || loading) return;

    const optimisticId = Date.now().toString();
    const optimisticSuggestion = {
      _id: optimisticId,
      username: "YOU",
      profile_image: "",
      text: text.trim(),
      created_at: new Date().toISOString(),
    };

    setSuggestions((prev) => [optimisticSuggestion, ...prev]);
    const currentText = text;
    setText("");
    setLoading(true);

    try {
      const res = await addSuggestion(submissionId, currentText);
      setSuggestions((prev) =>
        prev.map((s) => (s._id === optimisticId ? res.suggestion : s))
      );
    } catch {
      setSuggestions((prev) => prev.filter((s) => s._id !== optimisticId));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#f0ede8]">

      {/* Modal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b-[3px] border-[#111111] bg-[#111111] text-[#f0ede8]">
        <h3 className="text-sm font-black tracking-[0.1em] uppercase">
          COMMUNITY SUGGESTIONS
        </h3>
        <button
          onClick={onClose}
          className="p-1 border-[2px] border-[#f0ede8] hover:bg-[#f0ede8] hover:text-[#111111] transition-none active:translate-x-[2px] active:translate-y-[2px]"
        >
          <X size={20} strokeWidth={3} />
        </button>
      </div>

      {/* Suggestion List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isFetching ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="w-8 h-8 border-[4px] border-[#111111] border-t-transparent animate-spin" />
            <p className="text-[10px] font-bold text-[#111111] uppercase tracking-widest">LOADING...</p>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 border-[3px] border-[#111111] bg-[#fff]">
            <MessageSquareQuote size={48} strokeWidth={2} className="mb-4 text-[#111111]" />
            <p className="font-['Space_Grotesk',_sans-serif] font-black text-xl text-[#111111] uppercase tracking-tight">
              NO IDEAS YET
            </p>
            <p className="text-xs text-[#555555] mt-2 font-bold uppercase tracking-wider">
              SHARE YOUR PERSPECTIVE.
            </p>
          </div>
        ) : (
          suggestions.map((s, idx) => (
            <div
              key={s._id || idx}
              className="flex gap-4 items-start bg-[#fff] border-[2px] border-[#111111] p-4"
            >
              <button
                onClick={() => router.push(`/user/${s.user_id}`)}
                className="shrink-0 border-[2px] border-[#111111] hover:opacity-80 transition-none"
              >
                {imageSrc(s.profile_image) ? (
                  <img src={imageSrc(s.profile_image)!} className="w-10 h-10 object-cover" alt="" />
                ) : (
                  <div className="w-10 h-10 bg-[#111111] flex items-center justify-center text-[#f0ede8]">
                    <User size={20} strokeWidth={3} />
                  </div>
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="font-bold text-sm text-[#111111] uppercase truncate bg-[#fafac8] px-1 border-[2px] border-[#111111]">
                    {s.username}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-bold text-[#555555] uppercase">
                    <Clock size={12} strokeWidth={3} /> {formatTimeAgo(s.created_at)}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#111111] uppercase leading-relaxed break-words">
                  {s.text}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#f0ede8] border-t-[3px] border-[#111111]">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="TYPE SUGGESTION..."
            className="flex-1 bg-[#fff] border-[3px] border-[#111111] px-4 py-3 text-sm font-bold focus:bg-[#fafac8] focus:outline-none placeholder:text-[#888888] rounded-none uppercase"
          />
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || loading}
            className="flex items-center justify-center px-6 bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] font-bold uppercase tracking-widest hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <div className="w-5 h-5 border-[3px] border-current border-t-transparent animate-spin" />
            ) : (
              <Send size={20} strokeWidth={3} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}