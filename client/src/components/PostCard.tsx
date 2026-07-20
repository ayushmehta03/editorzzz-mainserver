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
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  Crown,
  Medal,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  toggleLike,
  trackView,
  getSuggestions,
  addSuggestion,
  addReply,
  getReply,
} from "@/lib/api";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface PostCardProps {
  post: any;
  onLikeChange?: (postId: string, liked: boolean, likeCount: number) => void;
}

const CARD_STYLE = `
  @keyframes tick-shimmer {
    0%   { filter: brightness(1) drop-shadow(0 0 0px #4fa3ff); }
    40%  { filter: brightness(1.35) drop-shadow(0 0 7px #4fa3ffcc); }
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
  if (seconds < 60) return `${Math.max(seconds, 0)}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w`;
  return `${Math.floor(days / 30)}mo`;
};

const imageSrc = (img: string) => {
  if (!img) return null;
  if (img.startsWith("http")) return img;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  return `${baseUrl}${img.startsWith("/") ? img : `/${img}`}`;
};

function VerifiedTick() {
  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 18 }}
      whileHover={{ scale: 1.12 }}
      className="relative ml-1 inline-flex h-4 w-4 shrink-0 align-middle"
    >
      <Image src="/blue.png" alt="Verified" fill sizes="16px" className="postcard-tick-img" />
    </motion.span>
  );
}

/* ── RANK BADGE ──────────────────────────────────────────────────────
   Sits as an overlay in the top-left corner of the media block.
   Ranks 1–3 get a glowing, wobbling medal/crown badge; rank 4+ gets a
   plain flat badge. Pure absolute-positioning + Tailwind, so it scales
   naturally between phone and laptop without separate breakpoints.  */
const RANK_STYLES: Record<number, { label: string; bg: string; ring: string; glow: string }> = {
  1: {
    label: "#1",
    bg: "bg-gradient-to-br from-[#ffe28a] to-[#ff9f1c]",
    ring: "ring-[#7a4a00]",
    glow: "255,196,64",
  },
  2: {
    label: "#2",
    bg: "bg-gradient-to-br from-[#f1f1f1] to-[#b6b6b6]",
    ring: "ring-[#5a5a5a]",
    glow: "220,220,220",
  },
  3: {
    label: "#3",
    bg: "bg-gradient-to-br from-[#e6b184] to-[#b06a2c]",
    ring: "ring-[#5c3517]",
    glow: "212,142,80",
  },
};

function RankBadge({ rank }: { rank: number }) {
  if (!rank) return null;

  if (rank > 3) {
    return (
      <span className="absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-[5px] bg-[#111111]/85 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wide text-[#f0ede8] ring-1 ring-[#f0ede8]/40 backdrop-blur-sm sm:text-[11px]">
        <Trophy size={12} strokeWidth={2.75} />
        Rank #{rank}
      </span>
    );
  }

  const { label, bg, ring, glow } = RANK_STYLES[rank];
  const Icon = rank === 1 ? Crown : Medal;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0, rotate: -14 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 15 }}
      className="absolute left-2.5 top-2.5 z-10"
    >
      <motion.div
        animate={{
          boxShadow: [
            `0 0 0px 0px rgba(${glow},0)`,
            `0 0 14px 3px rgba(${glow},0.65)`,
            `0 0 0px 0px rgba(${glow},0)`,
          ],
        }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className={`flex items-center gap-1.5 rounded-[6px] ${bg} px-2.5 py-1.5 ring-2 ${ring}`}
      >
        <motion.span
          animate={{ rotate: [0, -10, 8, -6, 4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1, ease: "easeInOut" }}
          className="inline-flex"
        >
          <Icon size={14} strokeWidth={2.75} className="text-[#111111] sm:h-[15px] sm:w-[15px]" />
        </motion.span>
        <span className="text-[11px] font-black uppercase tracking-wide text-[#111111] sm:text-[12px]">
          Rank {label}
        </span>
      </motion.div>

      {rank === 1 && (
        <>
          <motion.span
            className="pointer-events-none absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-[#fff6d6]"
            animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.3 }}
          />
          <motion.span
            className="pointer-events-none absolute -bottom-1 left-3 h-1 w-1 rounded-full bg-[#fff6d6]"
            animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.9 }}
          />
        </>
      )}
    </motion.div>
  );
}

export default function PostCard({ post, onLikeChange }: PostCardProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  const [liked, setLiked] = useState(post.liked || false);
  const [likes, setLikes] = useState(post.like_count || 0);
  const [muted, setMuted] = useState(true);
  const [showHeart, setShowHeart] = useState(false);
  const [openSuggestions, setOpenSuggestions] = useState(false);
  const [mediaRatio, setMediaRatio] = useState<number | null>(() => {
    const width = post.media_width || post.width;
    const height = post.media_height || post.height;
    return width && height ? width / height : null;
  });

  useEffect(() => {
    setLiked(post.liked || false);
    setLikes(post.like_count || 0);
  }, [post._id, post.liked, post.like_count]);

  const mediaUrl = post.media_url || "";
  const isVideo = mediaUrl.includes("/video/upload/") || /\.(mp4|webm|mov)$/i.test(mediaUrl);
  const isPortraitMedia = mediaRatio !== null && mediaRatio < 0.78;
  const mediaShellClass = isPortraitMedia
    ? "relative flex h-[min(68vh,620px)] min-h-[360px] w-full cursor-pointer items-center justify-center overflow-hidden bg-[#111111]"
    : "relative flex max-h-[72vh] min-h-[240px] w-full cursor-pointer items-center justify-center overflow-hidden bg-[#111111]";
  const mediaElementClass = isPortraitMedia
    ? "h-full w-full bg-[#111111] object-contain"
    : "h-auto max-h-[72vh] w-full object-contain";

  async function handleLike(forceLike = false) {
    try {
      if (forceLike && liked) return;
      const res = await toggleLike(post._id);
      const newCount = Math.max(0, likes + (res.liked ? 1 : -1));
      setLiked(res.liked);
      setLikes(newCount);
      onLikeChange?.(post._id, res.liked, newCount);
    } catch {}
  }

  function handleDoubleClick() {
    if (!liked) handleLike(true);
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 560);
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
    return () => { document.body.style.overflow = "auto"; };
  }, [openSuggestions]);

  return (
    <>
      <style>{CARD_STYLE}</style>

      <article className="mx-auto mb-6 w-full max-w-xl overflow-hidden rounded-[8px] border-2 border-[#111111] bg-[#fffdf8] font-['Space_Mono',_monospace] text-[#111111]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-[#f0ede8] px-3 py-3 sm:px-4">
          <button
            onClick={() => router.push(`/user/${post.user_id}`)}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[6px] bg-[#111111] ring-1 ring-[#111111]">
              <img src={imageSrc(post.profile_pic) || "/fallback.jpg"} className="h-full w-full object-cover" alt="" />
            </span>
            <span className="min-w-0">
              <span className="flex min-w-0 items-center text-sm font-black uppercase leading-none tracking-wide">
                <span className="truncate">{post.username}</span>
                {post.is_verified && <VerifiedTick />}
              </span>
              {post.created_at && (
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#606060]">
                  {formatTimeAgo(post.created_at)} ago
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => router.push(`/report/${post._id}`)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-[#555555] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px]"
            aria-label="Report post"
          >
            <Flag size={18} strokeWidth={2.75} />
          </button>
        </div>

        {/* Media */}
        <div ref={mediaRef} onDoubleClick={handleDoubleClick} className={mediaShellClass}>
          {post.rank && <RankBadge rank={post.rank} />}

          {isVideo ? (
            <>
              <video
                ref={videoRef}
                src={mediaUrl}
                autoPlay
                muted={muted}
                loop
                playsInline
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth && v.videoHeight) setMediaRatio(v.videoWidth / v.videoHeight);
                }}
                className={mediaElementClass}
              />
              <button
                onClick={(e) => { e.stopPropagation(); setMuted(!muted); }}
                className="absolute bottom-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-[5px] bg-[#f0ede8] text-[#111111] ring-1 ring-[#111111] hover:bg-[#fafac8] active:translate-x-[2px] active:translate-y-[2px]"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX size={18} strokeWidth={2.75} /> : <Volume2 size={18} strokeWidth={2.75} />}
              </button>
            </>
          ) : (
            <img
              src={mediaUrl}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth && img.naturalHeight) setMediaRatio(img.naturalWidth / img.naturalHeight);
              }}
              className={mediaElementClass}
              alt=""
            />
          )}
          <AnimatePresence>
            {showHeart && (
              <motion.div
                initial={{ scale: 0.45, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.25, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <Heart size={112} className="fill-[#f0ede8] text-[#f0ede8] drop-shadow-[4px_4px_0_#111111]" strokeWidth={2} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tournament */}
        {post.tournament_title && (
          <button
            onClick={() => router.push(`/contest/${post.tournament_id}`)}
            className="group block w-full bg-[#f7f3ea] px-4 py-3 text-left hover:bg-[#fafac8]"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-[4px] bg-[#111111] px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#f0ede8]">
                Tournament #{post.tournament_number}
              </span>
              <Trophy size={19} strokeWidth={2.75} className="shrink-0" />
            </div>
            <p className="font-['Space_Grotesk',_sans-serif] text-lg font-black uppercase leading-tight tracking-normal group-hover:underline sm:text-xl">
              {post.tournament_title}
            </p>
          </button>
        )}

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-4">
          <button
            onClick={() => handleLike()}
            className={`inline-flex h-10 items-center gap-2 rounded-[5px] px-3 text-sm font-black uppercase ring-1 ring-[#111111] active:translate-x-[2px] active:translate-y-[2px] ${
              liked ? "bg-[#111111] text-[#f0ede8]" : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"
            }`}
          >
            <Heart size={18} strokeWidth={2.75} className={liked ? "fill-[#f0ede8]" : ""} />
            <span>{likes}</span>
          </button>
          <button
            onClick={() => setOpenSuggestions(true)}
            className="inline-flex h-10 items-center gap-2 rounded-[5px] bg-[#f0ede8] px-3 text-sm font-black uppercase text-[#111111] ring-1 ring-[#111111] hover:bg-[#fafac8] active:translate-x-[2px] active:translate-y-[2px]"
          >
            <MessageCircle size={18} strokeWidth={2.75} />
            <span>{post.suggestion_count || 0}</span>
            <span className="hidden sm:inline">Suggestions</span>
          </button>
        </div>

        {/* Recent suggestions preview */}
        {post.recent_suggestions?.length > 0 && (
          <div className="bg-[#fffdf8] px-3 pb-3 sm:px-4">
            <div className="flex items-center justify-between px-1 py-2">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#555555]">
                Latest suggestions
              </p>
              <button
                onClick={() => setOpenSuggestions(true)}
                className="text-[10px] font-black uppercase tracking-[0.14em] underline underline-offset-2"
              >
                Open
              </button>
            </div>
            <div className="space-y-2">
              {post.recent_suggestions.slice(0, 2).map((s: any, idx: number) => (
                <button
                  key={s._id || idx}
                  onClick={() => setOpenSuggestions(true)}
                  className="flex w-full items-start gap-3 rounded-[6px] bg-[#f7f3ea] p-3 text-left hover:bg-[#fafac8]"
                >
                  <img
                    src={imageSrc(s.profile_image) || "/fallback.jpg"}
                    className="h-8 w-8 shrink-0 rounded-[4px] object-cover ring-1 ring-[#111111]"
                    alt=""
                  />
                  <p className="min-w-0 text-sm font-bold leading-snug text-[#111111] line-clamp-2">
                    <span className="mr-2 rounded-[2px] bg-[#111111] px-1 text-[#f0ede8] text-xs uppercase">
                      {s.username}
                    </span>
                    {s.text}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Suggestions modal */}
      <AnimatePresence>
        {openSuggestions && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpenSuggestions(false)}
              className="fixed inset-0 z-[100] cursor-pointer bg-[#111111]/80 backdrop-blur-[2px]"
            />
            <div className="pointer-events-none fixed inset-0 z-[101] flex items-end justify-center md:items-center">
              <motion.div
                initial={{ y: 32, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 32, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto flex h-[86vh] w-full flex-col overflow-hidden rounded-t-[10px] border-2 border-[#111111] bg-[#f0ede8] font-['Space_Mono',_monospace] md:h-[78vh] md:w-[600px] md:rounded-[10px]"
              >
                <SuggestionSection submissionId={post._id} onClose={() => setOpenSuggestions(false)} />
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── SUGGESTION SECTION ─────────────────────────────────────────────── */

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
    const optimistic = {
      _id: optimisticId,
      username: "YOU",
      profile_image: "",
      text: text.trim(),
      created_at: new Date().toISOString(),
      reply_count: 0,
    };

    setSuggestions((prev) => [optimistic, ...prev]);
    const currentText = text;
    setText("");
    setLoading(true);

    try {
      const res = await addSuggestion(submissionId, currentText);
      setSuggestions((prev) =>
        prev.map((s) => (s._id === optimisticId ? { ...res.suggestion, reply_count: 0 } : s))
      );
    } catch {
      setSuggestions((prev) => prev.filter((s) => s._id !== optimisticId));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-[#f0ede8]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 bg-[#111111] px-4 py-4 text-[#f0ede8] sm:px-5">
        <h3 className="text-sm font-black uppercase tracking-[0.12em]">
          Community suggestions
        </h3>
        <button
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] ring-1 ring-[#f0ede8] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px]"
          aria-label="Close"
        >
          <X size={20} strokeWidth={2.75} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {isFetching ? (
          <div className="flex h-full flex-col items-center justify-center gap-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#111111] border-t-transparent" />
            <p className="text-[10px] font-black uppercase tracking-widest">Loading</p>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-[8px] bg-[#fffdf8] p-6 text-center ring-1 ring-[#111111]">
            <MessageSquareQuote size={48} strokeWidth={2} className="mb-4 text-[#111111]" />
            <p className="font-['Space_Grotesk',_sans-serif] text-xl font-black uppercase">No ideas yet</p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#555555]">Share your perspective.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {suggestions.map((s, idx) => (
              <SuggestionItem key={s._id || idx} suggestion={s} router={router} />
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="bg-[#f0ede8] p-3 sm:p-4">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="Write a suggestion..."
            className="min-w-0 flex-1 rounded-[5px] bg-[#fffdf8] px-3 py-3 text-sm font-medium ring-1 ring-[#111111] placeholder:text-[#888888] focus:bg-[#fafac8] focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || loading}
            className="inline-flex h-12 w-14 shrink-0 items-center justify-center rounded-[5px] bg-[#111111] text-[#f0ede8] ring-1 ring-[#111111] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] disabled:pointer-events-none disabled:opacity-50"
            aria-label="Send"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-[3px] border-current border-t-transparent" />
            ) : (
              <Send size={20} strokeWidth={2.75} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function SuggestionItem({ suggestion, router }: { suggestion: any; router: any }) {
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState<any[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyCount, setReplyCount] = useState(suggestion.reply_count || 0);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const replyInputRef = useRef<HTMLInputElement>(null);

  async function loadReplies() {
    if (loadingReplies) return;
    setLoadingReplies(true);
    try {
      const res = await getReply(suggestion.id, 1, 50);
      setReplies(res.replies || []);
    } catch {}
    finally { setLoadingReplies(false); }
  }

  function toggleReplies() {
    if (!showReplies && replies.length === 0) loadReplies();
    setShowReplies((v) => !v);
  }

  async function handleSendReply() {
    if (!replyText.trim() || sendingReply) return;

    const optimisticId = Date.now().toString();
    const optimistic = {
      _id: optimisticId,
      username: "YOU",
      profile_image: "",
      text: replyText.trim(),
      created_at: new Date().toISOString(),
    };

    setReplies((prev) => [...prev, optimistic]);
    setReplyCount((c: number) => c + 1);
    const currentText = replyText;
    setReplyText("");
    setSendingReply(true);

    try {
      const res = await addReply(suggestion.id, currentText);
      setReplies((prev) =>
        prev.map((r) => (r._id === optimisticId ? res.reply : r))
      );
    } catch {
      setReplies((prev) => prev.filter((r) => r._id !== optimisticId));
      setReplyCount((c: number) => Math.max(0, c - 1));
    } finally {
      setSendingReply(false);
    }
  }

  useEffect(() => {
    if (showReplyInput) setTimeout(() => replyInputRef.current?.focus(), 80);
  }, [showReplyInput]);

  return (
    <div className="rounded-[8px] bg-[#fffdf8] ring-1 ring-[#111111]/20 overflow-hidden">
      {/* Suggestion body */}
      <div className="flex items-start gap-3 p-3 sm:p-4">
        <button
          onClick={() => router.push(`/user/${suggestion.user_id}`)}
          className="shrink-0 overflow-hidden rounded-[5px] ring-1 ring-[#111111] hover:opacity-80"
        >
          {imageSrc(suggestion.profile_image) ? (
            <img src={imageSrc(suggestion.profile_image)!} className="h-10 w-10 object-cover" alt="" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center bg-[#111111] text-[#f0ede8]">
              <User size={20} strokeWidth={2.75} />
            </div>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="min-w-0 truncate rounded-[4px] bg-[#fafac8] px-1.5 py-0.5 text-xs font-black uppercase ring-1 ring-[#111111]">
              {suggestion.username}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-[#888888]">
              <Clock size={11} strokeWidth={2.75} />
              {formatTimeAgo(suggestion.created_at)}
            </span>
          </div>
          <p className="break-words text-sm leading-relaxed text-[#111111]">
            {suggestion.text}
          </p>
        </div>
      </div>

      {/* Reply actions bar */}
      <div className="flex items-center gap-3 border-t border-[#111111]/10 px-3 py-2 sm:px-4">
        <button
          onClick={() => setShowReplyInput((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide text-[#555555] hover:text-[#111111]"
        >
          <CornerDownRight size={13} strokeWidth={2.75} />
          Reply
        </button>

        {replyCount > 0 && (
          <button
            onClick={toggleReplies}
            className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide text-[#555555] hover:text-[#111111]"
          >
            {showReplies ? <ChevronUp size={13} strokeWidth={2.75} /> : <ChevronDown size={13} strokeWidth={2.75} />}
            {replyCount} {replyCount === 1 ? "reply" : "replies"}
          </button>
        )}
      </div>

      {/* Reply input */}
      <AnimatePresence>
        {showReplyInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-[#111111]/10 bg-[#f7f3ea] px-3 py-2.5 sm:px-4"
          >
            <div className="flex gap-2">
              <input
                ref={replyInputRef}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendReply()}
                placeholder="Write a reply..."
                className="min-w-0 flex-1 rounded-[5px] bg-[#fffdf8] px-3 py-2 text-sm font-medium ring-1 ring-[#111111] placeholder:text-[#aaaaaa] focus:bg-[#fafac8] focus:outline-none"
              />
              <button
                onClick={handleSendReply}
                disabled={!replyText.trim() || sendingReply}
                className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-[5px] bg-[#111111] text-[#f0ede8] hover:bg-[#fafac8] hover:text-[#111111] disabled:pointer-events-none disabled:opacity-40"
                aria-label="Send reply"
              >
                {sendingReply ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Send size={15} strokeWidth={2.75} />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Replies list */}
      <AnimatePresence>
        {showReplies && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#111111]/10 bg-[#f7f3ea]"
          >
            {loadingReplies ? (
              <div className="flex items-center justify-center py-6">
                <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-[#111111] border-t-transparent" />
              </div>
            ) : replies.length === 0 ? (
              <p className="py-4 text-center text-[11px] font-bold uppercase tracking-wide text-[#888888]">
                No replies yet
              </p>
            ) : (
              <div className="space-y-0 divide-y divide-[#111111]/10">
                {replies.map((r, i) => (
                  <div key={r._id || i} className="flex items-start gap-3 px-4 py-3 pl-10">
                    <button
                      onClick={() => router.push(`/user/${r.user_id}`)}
                      className="shrink-0 overflow-hidden rounded-[4px] ring-1 ring-[#111111]/30 hover:opacity-80"
                    >
                      {imageSrc(r.profile_image) ? (
                        <img src={imageSrc(r.profile_image)!} className="h-8 w-8 object-cover" alt="" />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center bg-[#111111] text-[#f0ede8]">
                          <User size={15} strokeWidth={2.75} />
                        </div>
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-xs font-black uppercase tracking-wide text-[#111111]">
                          {r.username}
                        </span>
                        <span className="text-[10px] font-bold text-[#aaaaaa]">
                          {formatTimeAgo(r.created_at)}
                        </span>
                      </div>
                      <p className="break-words text-sm leading-relaxed text-[#111111]">
                        {r.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}