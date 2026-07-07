"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Clock,
  Lock,
  Trophy,
  Scale,
  Vote,
  FolderOpen,
  Sparkles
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

      const activeFiltered = (activeRes.tournaments || []).filter((t: any) => {
        const startTime = new Date(t.start_time).getTime();
        const endTime = new Date(t.end_time).getTime();
        return startTime <= now && endTime > now;
      });

      const completedFiltered = (completedRes.tournaments || []).filter((t: any) => {
        const startTime = new Date(t.start_time).getTime();
        return startTime > now;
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
      } catch{}
       await fetchTournaments();

    }
    init();
    const interval = setInterval(fetchTournaments, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = (t: any) => {
    const startTime = new Date(t.start_time).getTime();
    const now = Date.now();

    if (startTime > now) {
      toast.info("Registration hasn't started yet!", {
        description: "Check back later to join this contest.",
      });
      return;
    }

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

  const renderCards = (data: any[]) => {
    if (loading)
      return <EditorzzzLoader />;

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
      <div className="ez-grid">

        {data.map((t) => {
          const percent = Math.min((t.current_count / t.max_participants) * 100, 100);
          const typeUI = getTypeUI(t.type);

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="ez-card"
            >
              {/* Banner */}
              <div className="ez-card-banner">
                <img
                  src={t.banner || "/fallback.jpg"}
                  className="ez-card-img"
                  alt={t.title}
                />

                {/* Prize */}
                <div className="ez-prize">₹{t.prize_pool?.toLocaleString() || 0}</div>

                {/* Type badge */}
                <div className="ez-type-badge">
                  {typeUI.icon}
                  {typeUI.label}
                </div>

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
                  {tab === "live" ? (
                    <Countdown endTime={t.end_time} />
                  ) : (
                    <div className="ez-upcoming-badge">
                      <Lock size={12} strokeWidth={3} /> COMPLETED
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                <div className="ez-progress-track">
                  <motion.div
                    className="ez-progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </div>
                <div className="ez-progress-label">{Math.round(percent)}% FILLED</div>

                <button
                  onClick={() => handleAction(t)}
                  disabled={tab === "completed"}
                  className={`ez-card-btn ${tab === "completed" ? "ez-card-btn--disabled" : ""}`}
                >
                  {tab === "live" ? (
                    <><CiViewTimeline size={16} strokeWidth={3} />See More</>
                  ) : (
                    "COMING SOON"
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

        /* ── Base ── */
        .ez-page {
          min-height: 100vh;
          background: #f0ede8;
          /* FIX: Removed 'display: flex' to prevent the 288px margin push overflow */
          font-family: 'Space Mono', monospace;
          color: #111;
          /* FIX: Bulletproof horizontal scroll kill switch */
          overflow-x: hidden; 
        }
        .ez-main-wrap {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        @media (min-width: 1024px) {
          .ez-main-wrap { margin-left: 288px; } /* Sidebar offset */
        }
        
        /* Max-Width Container for Content */
        .ez-container {
          max-width: 860px;
          margin: 0 auto;
          width: 100%;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        /* ── Ticker ── */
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

        /* ── Header ── */
        .ez-header {
          padding: 32px 24px 0;
        }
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
          letter-spacing: 0;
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

        /* ── Tab switcher ── */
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
        .ez-tab--active {
          background: #111;
          color: #f0ede8;
        }
        .ez-tab:not(.ez-tab--active):hover {
          background: #fafac8;
          color: #111;
        }

        /* ── Main content ── */
        .ez-content {
          padding: 28px 24px 60px 24px;
        }

        /* ── Grid ── */
        .ez-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
        }
        @media (min-width: 640px) {
          .ez-grid { grid-template-columns: 1fr 1fr; }
        }

        /* ── Card ── */
        .ez-card {
          background: #fffdf8;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          border: 2px solid #111;
          border-radius: 12px;
        }

        /* ── Card banner ── */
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
        }

        /* Prize pill */
        .ez-prize {
          position: absolute;
          top: 0;
          right: 0;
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
          top: 0;
          left: 0;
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

        /* Bottom badges */
        .ez-card-bottom-badges {
          position: absolute;
          bottom: 12px;
          left: 12px;
          right: 12px;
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

        /* ── Card body ── */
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
          letter-spacing: 0;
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

        /* Countdown */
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

        /* Upcoming badge */
        .ez-upcoming-badge {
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
          background: #e8e4de;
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
        .ez-progress-fill {
          height: 100%;
          background: #111;
        }
        .ez-progress-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #555;
          margin-bottom: 24px;
        }

        /* Card button */
        .ez-card-btn {
          width: 100%;
          padding: 15px 16px;
          background: #111;
          color: #f0ede8;
          border: none;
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
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          margin-top: auto;
        }
        .ez-card-btn:hover {
          background: #fafac8;
          color: #111;
        }
        .ez-card-btn:active { transform: translate(2px, 2px); }
        .ez-card-btn--disabled {
          background: #e8e4de;
          color: #888;
          cursor: not-allowed;
        }
        .ez-card-btn--disabled:hover {
          background: #e8e4de;
          color: #888;
        }

        /* ── Empty state ── */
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
          .ez-header-top {
            display: block;
          }
          .ez-count-pill {
            display: inline-flex;
            margin-top: 14px;
          }
          .ez-tabs {
            max-width: none;
          }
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
            <header className="ez-header">
              <div className="ez-header-top">
                <div>
                  <p className="ez-eyebrow">Compete. Prove. Get discovered.</p>
                  <motion.h1
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ez-page-title"
                  >
                    Tournaments
                  </motion.h1>
                </div>
                {!loading && (
                  <div className="ez-count-pill">
                    {active.length} live / {completed.length} completed
                  </div>
                )}
              </div>
              <div className="ez-tabs">
                {(["live", "completed"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setTab(type)}
                    className={`ez-tab ${tab === type ? "ez-tab--active" : ""}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </header>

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
                  {tab === "live" ? renderCards(active) : renderCards(completed)}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
