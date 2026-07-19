"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Users,
  Clock,
  Lock,
  Trophy,
  Scale,
  Vote,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  Timer
} from "lucide-react";
import { toast } from "sonner";
import {
  getActiveTournaments,
  getCompletedTournaments,
  getMe
} from "@/lib/api";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import EditorzzzLoader from "@/components/EditorzzzLoader";
import { CiViewTimeline } from "react-icons/ci";

function Countdown({ endTime }: { endTime: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTime = () => {
      const end = new Date(endTime).getTime();
      const now = Date.now();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("Ended");
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) setTimeLeft(`${days}d ${hours}h`);
      else if (hours > 0) setTimeLeft(`${hours}h ${minutes}m`);
      else setTimeLeft(`${minutes}m ${seconds}s`);
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <div className="ez-countdown">
      <Clock size={12} strokeWidth={3} />
      <span>{timeLeft === "Ended" ? "Ended" : `${timeLeft}`}</span>
    </div>
  );
}

// ── Stagger choreography for the header and grid ──
const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

export default function BrowseContestsPage() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [active, setActive] = useState<any[]>([]);
  const [completed, setCompleted] = useState<any[]>([]);
  const [tab, setTab] = useState<"live" | "completed">("live");
  const [loading, setLoading] = useState(true);

  const fetchTournaments = async () => {
    try {
      const [activeRes, completedRes] = await Promise.all([
        getActiveTournaments(),
        getCompletedTournaments()
      ]);

      const now = Date.now();

      // Active = truly live (started and not ended) + upcoming (not started yet)
      const activeFiltered = (activeRes.tournaments || []).filter((t: any) => {
        const endTime = new Date(t.end_time).getTime();
        return endTime > now;
      });

      const completedFiltered = (completedRes.tournaments || []).filter((t: any) => {
        const endTime = new Date(t.end_time).getTime();
        return endTime < now;
      });

      setActive(activeFiltered);
      setCompleted(completedFiltered);
    } catch (err) {
      console.error("Tournament fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function init() {
      try {
        const me = await getMe();
        const userData = me.user || me;
        setUser(userData);
      } catch {}
      await fetchTournaments();
    }
    init();
    const interval = setInterval(fetchTournaments, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = (t: any, isCompleted = false) => {
    // Always allow navigation — both live and completed
    router.push(`/contest/${t.id}`);
  };

  const getTypeUI = (type: string) => {
    if (type === "judge_based" || type === "judge") {
      return { label: "Judge Based", icon: <Scale size={12} strokeWidth={3} /> };
    }
    if (type === "vote_based" || type === "vote") {
      return { label: "Vote Based", icon: <Vote size={12} strokeWidth={3} /> };
    }
    return { label: "Judge Based", icon: <Trophy size={12} strokeWidth={3} /> };
  };

  const isUpcoming = (t: any) => {
    const startTime = new Date(t.start_time).getTime();
    return startTime > Date.now();
  };

  const renderCards = (data: any[], isCompleted = false) => {
    if (loading) return <EditorzzzLoader />;

    if (!data.length)
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="ez-empty"
        >
          <Trophy size={48} strokeWidth={2} color="#111" />
          <p className="ez-empty-text">No {tab} contests right now.</p>
          <p className="ez-empty-sub">Check back soon — new tournaments drop regularly.</p>
        </motion.div>
      );

    return (
      <motion.div
        className="ez-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {data.map((t) => {
          const percent = Math.min((t.current_count / t.max_participants) * 100, 100);
          const typeUI = getTypeUI(t.type);
          const upcoming = !isCompleted && isUpcoming(t);

          return (
            <motion.div
              key={t.id}
              variants={cardVariants}
              whileHover={{
                y: -8,
                scale: 1.02,
                boxShadow: "0 18px 34px rgba(17,17,17,0.2)",
              }}
              whileTap={{ scale: 0.985, y: -4 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className={`ez-card ${isCompleted ? "ez-card--completed" : ""} ${upcoming ? "ez-card--upcoming" : ""}`}
              onClick={() => handleAction(t, isCompleted)}
              role="button"
              tabIndex={0}
              aria-label={`Open ${t.title || "contest"}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleAction(t, isCompleted);
                }
              }}
            >
              {/* Banner */}
              <div className="ez-card-banner">
                <img
                  src={t.banner || "/fallback.jpg"}
                  className={`ez-card-img ${isCompleted ? "ez-card-img--dimmed" : ""}`}
                  alt={t.title}
                />

                {/* Prize */}
                <div className="ez-prize">₹{t.prize_pool?.toLocaleString() || 0}</div>

                {/* Type badge */}
                <div className="ez-type-badge">
                  {typeUI.icon}
                  {typeUI.label}
                </div>

                {/* COMPLETED overlay badge */}
                {isCompleted && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 20 }}
                    className="ez-completed-badge"
                  >
                    <motion.span
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                      style={{ display: "flex" }}
                    >
                      <CheckCircle2 size={14} strokeWidth={3} />
                    </motion.span>
                    COMPLETED
                  </motion.div>
                )}

                {/* UPCOMING overlay badge */}
                {upcoming && (
                  <motion.div
                    className="ez-upcoming-overlay-badge"
                    animate={{ opacity: [1, 0.6, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  >
                    <Timer size={12} strokeWidth={3} />
                    COMING SOON
                  </motion.div>
                )}

                {/* Bottom badges */}
                <div className="ez-card-bottom-badges">
                  {t.label && (
                    <div className="ez-label-badge">
                      <Sparkles size={10} strokeWidth={3} />
                      {t.label}
                    </div>
                  )}
                  {(t.category || t.cateogry) && (
                    <div className="ez-category-badge">
                      <FolderOpen size={10} strokeWidth={3} />
                      {t.category || t.cateogry}
                    </div>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="ez-card-body">
                <h3 className="ez-card-title">{t.title || "UNTITLED CONTEST"}</h3>

                <div className="ez-card-meta">
                  <div className="ez-participants">
                    <Users size={14} strokeWidth={3} />
                    {t.current_count || 0} / {t.max_participants || 1}
                  </div>
                  {isCompleted ? (
                    <div className="ez-ended-pill">
                      <Lock size={12} strokeWidth={3} />
                      ENDED
                    </div>
                  ) : upcoming ? (
                    <div className="ez-soon-pill">
                      <Timer size={12} strokeWidth={3} />
                      SOON
                    </div>
                  ) : (
                    <Countdown endTime={t.end_time} />
                  )}
                </div>

                {/* Progress bar */}
                <div className="ez-progress-track">
                  <motion.div
                    className={`ez-progress-fill ${isCompleted ? "ez-progress-fill--completed" : ""}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </div>
                <div className="ez-progress-label">{Math.round(percent)}% FILLED</div>

                {/* Purely visual now — the whole card handles the click,
                    so this stays out of the tab order to avoid a double stop. */}
                <button
                  tabIndex={-1}
                  aria-hidden="true"
                  className={`ez-card-btn ${isCompleted ? "ez-card-btn--view" : upcoming ? "ez-card-btn--upcoming" : ""}`}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 size={16} strokeWidth={3} />
                      VIEW RESULTS
                    </>
                  ) : upcoming ? (
                    <>
                      <Timer size={16} strokeWidth={3} />
                      COMING SOON
                    </>
                  ) : (
                    <>
                      <CiViewTimeline size={16} />
                      See More
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

        .ez-page {
          min-height: 100vh;
          background: #f0ede8;
          font-family: 'Space Mono', monospace;
          color: #111;
          overflow-x: hidden;
        }
        .ez-main-wrap {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        @media (min-width: 1024px) {
          .ez-main-wrap { margin-left: 288px; }
        }
        .ez-container {
          max-width: 860px;
          margin: 0 auto;
          width: 100%;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        /* Ticker */
        .ez-ticker {
          background: #111;
          color: #f0ede8;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 10px 0;
          overflow: hidden;
          white-space: nowrap;
          width: 100%;
        }
        .ez-ticker-track {
          display: inline-block;
          animation: ticker 20s linear infinite;
        }
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        /* Header */
        .ez-header { padding: 32px 24px 0; }
        .ez-header-top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 20px;
        }
        .ez-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: #555;
          margin-bottom: 6px;
        }
        .ez-page-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 32px;
          text-transform: uppercase;
          color: #111;
          margin-bottom: 0;
        }
        .ez-count-pill {
          flex-shrink: 0;
          border-radius: 999px;
          background: #111;
          color: #f0ede8;
          padding: 8px 12px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        /* Tabs */
        .ez-tabs {
          display: flex;
          width: 100%;
          max-width: 360px;
          border: 2px solid #111;
          border-radius: 10px;
          background: #fffdf8;
          padding: 4px;
        }
        .ez-tab {
          flex: 1;
          padding: 12px 18px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          background: transparent;
          color: #555;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
        }
        .ez-tab--active { background: #111; color: #f0ede8; }
        .ez-tab:not(.ez-tab--active):hover { background: #fafac8; color: #111; }

        /* Content */
        .ez-content { padding: 28px 24px 60px 24px; }

        /* Grid */
        .ez-grid { display: grid; grid-template-columns: 1fr; gap: 18px; }
        @media (min-width: 640px) {
          .ez-grid { grid-template-columns: 1fr 1fr; }
        }

        /* Card — the entire card is now the click target */
        .ez-card {
          background: #fffdf8;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          border: 2px solid #111;
          border-radius: 12px;
          cursor: pointer;
          outline: none;
        }
        .ez-card:focus-visible {
          outline: 2px solid #b8860b;
          outline-offset: 3px;
        }
        .ez-card--completed {
          border-color: #555;
          opacity: 0.9;
        }
        .ez-card--completed:hover { opacity: 1; }
        .ez-card--upcoming { border-style: dashed; }

        /* Banner */
        .ez-card-banner {
          position: relative;
          aspect-ratio: 16/9;
          overflow: hidden;
          background: #111;
        }
        .ez-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0.9;
          transition: transform 0.35s ease, opacity 0.2s ease;
        }
        .ez-card:hover .ez-card-img { transform: scale(1.06); }
        .ez-card-img--dimmed { opacity: 0.55; filter: grayscale(30%); }

        /* Prize */
        .ez-prize {
          position: absolute;
          top: 0; right: 0;
          background: #fafac8;
          color: #111;
          border-bottom-left-radius: 8px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 13px;
          padding: 6px 12px;
          letter-spacing: 0.04em;
        }

        /* Type badge */
        .ez-type-badge {
          position: absolute;
          top: 0; left: 0;
          background: #111;
          color: #f0ede8;
          border-bottom-right-radius: 8px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 6px 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 700;
        }

        /* COMPLETED badge — centered on banner */
        .ez-completed-badge {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          background: #111;
          color: #fafac8;
          border: 2px solid #fafac8;
          border-radius: 999px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 10px 18px;
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        }

        /* COMING SOON badge — centered on banner */
        .ez-upcoming-overlay-badge {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          background: #fafac8;
          color: #111;
          border: 2px solid #111;
          border-radius: 999px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 10px 18px;
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        }

        /* Bottom badges */
        .ez-card-bottom-badges {
          position: absolute;
          bottom: 12px; left: 12px; right: 12px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          pointer-events: none;
        }
        .ez-label-badge, .ez-category-badge {
          background: #f0ede8;
          color: #111;
          border: 1px solid #111;
          border-radius: 999px;
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 6px 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 700;
        }

        /* Card body */
        .ez-card-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .ez-card-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 20px;
          text-transform: uppercase;
          color: #111;
          margin-bottom: 16px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          line-height: 1.05;
        }
        .ez-card-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .ez-participants {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          color: #111;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .ez-countdown {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #111;
          border-radius: 999px;
          background: #f0ede8;
          padding: 6px 10px;
        }
        .ez-ended-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #f0ede8;
          border-radius: 999px;
          background: #555;
          padding: 6px 10px;
        }
        .ez-soon-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #111;
          border-radius: 999px;
          background: #fafac8;
          border: 1.5px solid #111;
          padding: 6px 10px;
        }

        /* Progress */
        .ez-progress-track {
          width: 100%;
          height: 9px;
          background: #f0ede8;
          border-radius: 999px;
          margin-bottom: 6px;
          overflow: hidden;
          box-shadow: inset 0 0 0 1px #111;
        }
        .ez-progress-fill { height: 100%; background: #111; }
        .ez-progress-fill--completed { background: #888; }
        .ez-progress-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #555;
          margin-bottom: 24px;
        }

        /* Buttons — now purely visual (the whole card is the real click
           target), restyled off solid-black to the site's cream/outline
           look so it doesn't clash */
        .ez-card-btn {
          width: 100%;
          padding: 15px 16px;
          background: #fffdf8;
          color: #111;
          border: 2px solid #111;
          border-radius: 8px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          pointer-events: none;
          box-shadow: 3px 3px 0 rgba(17,17,17,0.14);
          transition: background 0.15s, color 0.15s, box-shadow 0.15s;
          margin-top: auto;
        }
        .ez-card:hover .ez-card-btn {
          background: #111;
          color: #fafac8;
          box-shadow: 4px 4px 0 rgba(184,134,11,0.45);
        }

        /* VIEW RESULTS — fafac8 bg by default, inverts on card hover */
        .ez-card-btn--view {
          background: #fafac8;
          color: #111;
          border: 2px solid #111;
        }
        .ez-card:hover .ez-card-btn--view { background: #111; color: #fafac8; }

        /* COMING SOON — muted, stays muted even on hover */
        .ez-card-btn--upcoming {
          background: #e8e4de;
          color: #888;
          border: 2px dashed #888;
          box-shadow: none;
        }
        .ez-card:hover .ez-card-btn--upcoming { background: #e8e4de; color: #888; }

        /* Empty state */
        .ez-empty {
          border: 2px solid #111;
          border-radius: 12px;
          padding: 64px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 16px;
          background: #fff;
        }
        .ez-empty-text {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 20px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #111;
        }
        .ez-empty-sub {
          font-family: 'Space Mono', monospace;
          font-size: 12px;
          font-weight: 700;
          color: #555;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        @media (max-width: 560px) {
          .ez-header-top { display: block; }
          .ez-count-pill { display: inline-flex; margin-top: 14px; }
          .ez-tabs { max-width: none; }
        }
      `}</style>

      <div className="ez-page">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div className="ez-main-wrap">
          <div className="lg:hidden">
            <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />
          </div>

          {/* Ticker */}
          <div className="ez-ticker">
            <span className="ez-ticker-track">
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; TOURNAMENT COMING SOON &nbsp;•&nbsp;&nbsp;
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; TOURNAMENT COMING SOON &nbsp;•&nbsp;
            </span>
          </div>

          <div className="ez-container">
            {/* Header + Tabs */}
            <motion.header
              className="ez-header"
              initial="hidden"
              animate="show"
              variants={containerVariants}
            >
              <div className="ez-header-top">
                <div>
                  <motion.p
                    className="ez-eyebrow"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  >
                    Compete. Prove. Get discovered.
                  </motion.p>
                  <motion.h1
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut", delay: 0.05 }}
                    className="ez-page-title"
                  >
                    Tournaments
                  </motion.h1>
                </div>
                {!loading && (
                  <motion.div
                    className="ez-count-pill"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 22 }}
                  >
                    {active.length} live / {completed.length} completed
                  </motion.div>
                )}
              </div>
              <motion.div
                className="ez-tabs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.35, ease: "easeOut" }}
              >
                {(["live", "completed"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setTab(type)}
                    className={`ez-tab ${tab === type ? "ez-tab--active" : ""}`}
                  >
                    {type}
                  </button>
                ))}
              </motion.div>
            </motion.header>

            {/* Cards */}
            <main className="ez-content">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab === "live"
                    ? renderCards(active, false)
                    : renderCards(completed, true)}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}