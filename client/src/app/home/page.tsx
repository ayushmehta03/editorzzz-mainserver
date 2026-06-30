"use client";
import { useEffect, useState } from "react";
import { getFeed, getMe, getVotingContests, getFeatureedPost } from "@/lib/api";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import PostCard from "@/components/PostCard";
import WelcomeToast from "@/components/WelcomeBack";
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";
import ContestTimer from "@/components/CountDownTimer";
import { Trophy, Users, ChevronRight, Hash, Rss, Sparkles } from "lucide-react";

function renderWithLinks(text: string) {
  const splitRegex = /(https:\/\/[^\s]+)/g;
  const testRegex = /^https:\/\/[^\s]+$/;
  const parts = text.split(splitRegex);

  return parts.map((part, i) =>
    testRegex.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: "#fafac8",
          display: "inline-flex",
          alignItems: "center",
          verticalAlign: "middle",
          margin: "0 4px",
          transition: "opacity 0.2s",
        }}
        title="Open link"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: "1em", height: "1em" }}
        >
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </a>
    ) : (
      part
    )
  );
}
function FeaturedPost({ post }: { post: { title: string; descreption: string; banner_url: string } }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{
        marginBottom: "32px",
        border: "2px solid #111111",
        borderRadius: "10px",
        background: "#111111",
        overflow: "hidden",
      }}
    >
      {/* Banner */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 7",
          overflow: "hidden",
        }}
      >
        <img
          src={post.banner_url}
          alt={post.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            opacity: 0.9,
          }}
        />

        {/* Featured badge */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            background: "#fafac8",
            color: "#111111",
            borderBottomRightRadius: "8px",
            padding: "8px 14px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontFamily: "'Space Mono', monospace",
            fontSize: "10px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          <motion.span
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
            style={{ display: "flex" }}
          >
            <Sparkles size={12} strokeWidth={3} />
          </motion.span>
          Featured
        </motion.div>

        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(17,17,17,0) 40%, rgba(17,17,17,0.85) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Text content */}
      <div style={{ padding: "20px 24px 24px" }}>
        <h3
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900,
            fontSize: "clamp(18px, 4vw, 24px)",
            color: "#f0ede8",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            lineHeight: 1.15,
            marginBottom: "10px",
          }}
        >
          {post.title}
        </h3>
        <p
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: "13px",
            fontWeight: 700,
            color: "#aaaaaa",
            lineHeight: 1.6,
          }}
        >
          {renderWithLinks(post.descreption)}
        </p>
      </div>
    </motion.div>
  );
}

export default function HomePage() {
  const [mode, setMode] = useState<"feed" | "vote">("feed");
  const [posts, setPosts] = useState<any[]>([]);
  const [contests, setContests] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [featuredPost, setFeaturedPost] = useState<any>(null);

  useEffect(() => {
    async function init() {
      try {
        const me = await getMe();
        setUser(me.user || me);
        const res = await getFeed(1);
        setPosts(res.feed || []);
        const voting = await getVotingContests();
        setContests(voting || []);
      } catch (err) {
        console.error(err);
        toast.error("FAILED TO LOAD DATA");
      } finally {
        setLoading(false);
      }
    }

    async function loadFeatured() {
      try {
        const res = await getFeatureedPost();
        if (res?.title && res?.banner_url) {
          setFeaturedPost(res);
        }
      } catch {
        // No featured post or request failed — silently fall back to normal feed
      }
    }

    init();
    loadFeatured();
  }, []);

  const tabs = [
    { key: "feed", label: "Feed", icon: Rss },
    { key: "vote", label: "Live Voting", icon: Trophy },
  ];

  return (
    <div className="flex min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',monospace]">
      <Toaster richColors position="top-center" />
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex flex-1 flex-col lg:ml-72">
        <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />
        {user && <WelcomeToast name={user.name} />}

        {/* Sticky Tab Bar */}
        <div className="sticky top-0 z-30 bg-[#f0ede8]/95 px-4 py-3 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-[860px] rounded-[10px] border-2 border-[#111111] bg-[#fffdf8] p-1">
          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setMode(tab.key as any)}
                className={`
                  flex-1 flex items-center justify-center gap-2 rounded-[7px] py-3
                  font-['Space_Grotesk',sans-serif] font-black text-[13px] uppercase tracking-[0.08em]
                  transition-colors
                  ${active ? "bg-[#111111] text-[#f0ede8]" : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"}
                `}
              >
                <Icon size={15} strokeWidth={3} />
                <span className={i === 1 ? "hidden sm:inline" : ""}>{tab.label}</span>
                {tab.key === "vote" && contests.length > 0 && (
                  <span
                    className={`rounded-[4px] text-[9px] font-bold px-2 py-[2px] ${
                      active ? "bg-[#f0ede8] text-[#111111]" : "bg-[#111111] text-[#f0ede8]"
                    }`}
                  >
                    {contests.length} LIVE
                  </span>
                )}
              </button>
            );
          })}
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 max-w-[860px] mx-auto w-full">
          <AnimatePresence mode="wait">

            {/* ── FEED ── */}
            {mode === "feed" && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="mb-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-1">
                      What's happening
                    </p>
                    <h2 className="text-3xl font-['Space_Grotesk',sans-serif] font-black uppercase tracking-normal text-[#111111]">
                      Featured Feed
                    </h2>
                  </div>
                  {!loading && posts.length > 0 && (
                    <span className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.1em] text-[#555555]">
                      {posts.length} posts
                    </span>
                  )}
                </div>

                {/* Featured Post — only shown when one is live */}
                {!loading && featuredPost && <FeaturedPost post={featuredPost} />}

                {loading ? (
                  <div className="rounded-[10px] border-2 border-[#111111] bg-[#fffdf8] p-10 text-center">
                    <p className="font-['Space_Mono',monospace] text-[11px] uppercase tracking-[0.15em] text-[#555555] animate-pulse">
                      Loading feed...
                    </p>
                  </div>
                ) : posts.length === 0 ? (
                  <div className="rounded-[10px] border-2 border-[#111111] bg-[#fffdf8] p-10 text-center">
                    <p className="font-['Space_Grotesk',sans-serif] text-xl font-black uppercase tracking-tight text-[#111111]">
                      YOU'VE HIT THE END
                    </p>
                    <p className="text-[#555555] mt-2 font-bold uppercase text-sm">
                      Check back later for more.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-8">
                    {posts.map((post) => (
                      <PostCard key={post._id} post={post} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── VOTE ── */}
            {mode === "vote" && (
              <motion.div
                key="vote"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="mb-8">
                  <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-1">
                    Community Choice Awards
                  </p>
                  <h1 className="text-3xl font-['Space_Grotesk',sans-serif] font-black uppercase tracking-normal text-[#111111] flex items-center gap-3">
                    <Trophy size={28} strokeWidth={3} />
                    Live Voting
                  </h1>
                  <p className="text-[#555555] mt-2 font-bold uppercase text-sm tracking-wide">
                    Explore entries. Cast your vote. Shape the leaderboard.
                  </p>
                </div>

                {loading ? (
                  <div className="rounded-[10px] border-2 border-[#111111] bg-[#fffdf8] p-10 text-center">
                    <p className="font-['Space_Mono',monospace] text-[11px] uppercase tracking-[0.15em] text-[#555555] animate-pulse">
                      Loading voting action ...
                    </p>
                  </div>
                ) : !contests || contests.length === 0 ? (
                  <div className="rounded-[10px] border-2 border-[#111111] bg-[#fffdf8] p-10 text-center">
                    <Trophy size={32} strokeWidth={2} className="mx-auto mb-4 text-[#555555]" />
                    <p className="font-['Space_Grotesk',sans-serif] text-xl font-black uppercase text-[#111111]">
                      NO ACTIVE VOTING
                    </p>
                    <p className="text-[#555555] mt-2 font-bold uppercase text-sm">
                      New contests will open for voting soon.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {contests.map((contest) => (
                      <div
                        key={contest._id || contest.id}
                        className="bg-[#fffdf8] border-2 border-[#111111] rounded-[10px] relative flex flex-col overflow-hidden"
                      >
                        <div className="relative h-48 bg-[#111111]">
                          <img
                            src={contest.banner || "/fallback.jpg"}
                            alt={contest.title}
                            className="w-full h-full object-cover opacity-90"
                          />
                          <div className="absolute top-3 left-3 rounded-[6px] bg-[#111111] text-[#f0ede8] px-3 py-2 font-black text-xs">
                            <ContestTimer endTime={contest.voting_end_time} />
                          </div>
                          <div className="absolute bottom-3 right-3 rounded-[6px] bg-[#fafac8] text-[#111111] px-4 py-2 text-sm font-['Space_Grotesk',sans-serif] font-black uppercase tracking-widest">
                            ₹{contest.prize_pool?.toLocaleString() || 0}
                          </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="mb-6">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="rounded-[4px] bg-[#111111] text-[#f0ede8] text-[10px] uppercase tracking-[0.1em] px-2 py-1 font-bold">
                                {contest.category || contest.type || "FRAME"}
                              </span>
                              {contest.number && (
                                <span className="flex items-center text-sm font-bold text-[#555555]">
                                  <Hash size={14} strokeWidth={3} />
                                  {contest.number}
                                </span>
                              )}
                            </div>
                            <h3 className="text-2xl font-['Space_Grotesk',sans-serif] font-black text-[#111111] uppercase leading-tight mt-3 tracking-normal">
                              {contest.title || "UNTITLED FRAME"}
                            </h3>
                          </div>
                          <div className="mt-auto">
                            <div className="flex justify-between items-end text-xs font-bold text-[#111111] uppercase tracking-widest mb-2">
                              <span className="flex items-center gap-2">
                                <Users size={14} strokeWidth={3} /> {contest.current_count || 0} JOINED
                              </span>
                              <span>
                                {Math.round(
                                  ((contest.current_count || 0) / (contest.max_participants || 1)) * 100
                                )}% FULL
                              </span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-[#f0ede8] ring-1 ring-[#111111] overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.min(
                                    ((contest.current_count || 0) / (contest.max_participants || 1)) * 100,
                                    100
                                  )}%`,
                                }}
                                transition={{ duration: 0.5, ease: "linear" }}
                                className="h-full bg-[#111111]"
                              />
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              if (contest.slug || contest.id)
                                window.location.href = `/contest/${contest.id}`;
                            }}
                            className="mt-6 w-full rounded-[7px] py-4 text-sm font-['Space_Grotesk',sans-serif] font-black text-[#f0ede8] bg-[#111111] uppercase tracking-[0.08em] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-colors flex items-center justify-center gap-2"
                          >
                            Enter Frame <ChevronRight size={18} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
