"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation"; 
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";

import {
  Users,
  Clock,
  FolderOpen,
  CheckCircle2,
  UserPlus,
  Layers,
  Trophy,
  Scale,
  Vote,
  Zap,
  CalendarClock,
  BadgeCheck,
  Gavel,
  ThumbsUp,
  LogIn
} from "lucide-react";

import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import Leaderboard from "@/components/Leaderboard";
import SubmitDesign from "@/components/SubmitDesign";

import {
  getTournamentById,
  getTournamentLeaderboard,
  getMe,
  registerTournament
} from "@/lib/api";

const TournamentCompleted = "completed";
const TournamentActive    = "active";
const TournamentUpcoming  = "upcoming";
const TournamentJudging   = "judging";
const TournamentVoting    = "voting";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
    [TournamentActive]: {
      label: "● ACTIVE",
      icon: <Zap size={12} strokeWidth={3} />,
      cls: "ez-badge ez-badge-active",
    },
    [TournamentUpcoming]: {
      label: "UPCOMING",
      icon: <CalendarClock size={12} strokeWidth={3} />,
      cls: "ez-badge ez-badge-upcoming",
    },
    [TournamentJudging]: {
      label: "JUDGING",
      icon: <Gavel size={12} strokeWidth={3} />,
      cls: "ez-badge ez-badge-judging",
    },
    [TournamentVoting]: {
      label: "● VOTING",
      icon: <ThumbsUp size={12} strokeWidth={3} />,
      cls: "ez-badge ez-badge-voting",
    },
    [TournamentCompleted]: {
      label: "COMPLETED",
      icon: <BadgeCheck size={12} strokeWidth={3} />,
      cls: "ez-badge",
    },
  };

  const cfg = map[status] ?? { label: status?.toUpperCase() ?? "UNKNOWN", icon: null, cls: "ez-badge" };

  return (
    <span className={cfg.cls} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

export default function ContestPage() {
  const { id } = useParams();
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [tournament, setTournament] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [leaderboardMeta, setLeaderboardMeta] = useState<any>({});

  const [registered, setRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [showSuccessAnim, setShowSuccessAnim] = useState(false);
  const [rulesExpanded, setRulesExpanded] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!id) return;
    const stored = localStorage.getItem(`registered_${id}`);
    if (stored === "true") {
      setRegistered(true);
    }
  }, [id]);

  useEffect(() => {
    if (!tournament?.end_time) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(tournament.end_time).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("ENDED");
        clearInterval(interval);
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);

      setTimeLeft(`${d}D ${h}H ${m}M`);
    }, 1000);

    return () => clearInterval(interval);
  }, [tournament]);

  useEffect(() => {
    async function load() {
      try {
        const t = await getTournamentById(id as string);

        if (t.status === TournamentUpcoming) {
          toast.info("CONTEST WILL OPEN ONCE IT IS LIVE ⏳");
          router.push("/contests");
          return;
        }

        setTournament(t);

        const lb = await getTournamentLeaderboard(id as string);
        setLeaderboard(lb.leaderboard || []);
        setLeaderboardMeta({
          is_judging_completed: lb.is_judging_completed,
          is_live: lb.is_live,
          result_time: lb.result_time,
          tournament_title: lb.tournament_title,
        });

        try {
          const me = await getMe();
          const userData = me.user || me;
          setUser(userData);
          setIsLoggedIn(true);

          const isUserRegistered =
            userData?.registered_tournaments?.some(
              (tid: any) => String(tid) === String(id)
            ) || localStorage.getItem(`registered_${id}`) === "true";

          if (isUserRegistered) {
            setRegistered(true);
          }
        } catch {
          setIsLoggedIn(false);
        }
      } catch (err) {
        console.error("Error loading contest data:", err);
      }
    }

    load();
  }, [id, router]);

  async function handleRegister() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    try {
      setRegistering(true);

      await registerTournament(id as string);

      localStorage.setItem(`registered_${id}`, "true");

      const me = await getMe();
      const userData = me.user || me;
      setUser(userData);

      setShowSuccessAnim(true);
      setRegistered(true);

      setTimeout(() => {
        setShowSuccessAnim(false);
      }, 2000);

      setTournament((prev: any) => ({
        ...prev,
        current_count: (prev.current_count || 0) + 1
      }));
    } catch (err: any) {
      toast.error(err.message || "ALREADY REGISTERED OR ERROR OCCURRED");

      if (err.message?.toLowerCase().includes("already")) {
        setRegistered(true);
        localStorage.setItem(`registered_${id}`, "true");
      }
    } finally {
      setRegistering(false);
    }
  }

  if (!tournament) {
    return <div className="min-h-screen bg-[#f0ede8]"></div>;
  }

  const formatDate = (dateStr: string) =>
    dateStr
      ? new Date(dateStr)
          .toLocaleDateString("en-IN", { day: "numeric", month: "short" })
          .toUpperCase()
      : "TBA";

  const descriptionLong = tournament.description && tournament.description.length > 200;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

        /* ── Base ── */
        .ez-page {
          min-height: 100vh;
          background: #f0ede8;
          font-family: 'Space Mono', monospace;
          color: #111111;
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
        .ez-main { padding-bottom: 120px; width: 100%; }
        .ez-inner {
          max-width: 860px;
          margin: 0 auto;
          padding: 24px;
          width: 100%;
        }

        /* ── Success overlay ── */
        .ez-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(17, 17, 17, 0.9);
        }
        .ez-overlay-card {
          background: #f0ede8;
          border: 3px solid #111;
          padding: 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
        .ez-overlay-icon {
          width: 80px;
          height: 80px;
          border: 3px solid #111;
          background: #fafac8;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ez-overlay-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 32px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #111;
        }
        .ez-overlay-sub {
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          background: #111;
          color: #f0ede8;
          padding: 4px 12px;
        }

        /* ── Banner ── */
        .ez-banner {
          border: 3px solid #111;
          display: flex;
          flex-direction: column;
          background: #111;
        }
        .ez-banner-img-wrap {
          position: relative;
          width: 100%;
          height: 200px;
          border-bottom: 3px solid #111;
        }
        @media (min-width: 640px) { .ez-banner-img-wrap { height: 280px; } }
        .ez-banner-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0.9;
        }
        .ez-banner-content {
          padding: 24px;
          background: #111;
        }
        .ez-badges { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
        .ez-badge {
          background: #f0ede8;
          color: #111;
          border: 2px solid #111;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 6px 12px;
          font-weight: 700;
        }
        .ez-badge-active   { background: #fafac8; color: #111; border-color: #fafac8; }
        .ez-badge-upcoming { background: #c8e6ff; color: #111; border-color: #c8e6ff; }
        .ez-badge-judging  { background: #ffd6a5; color: #111; border-color: #ffd6a5; }
        .ez-badge-voting   { background: #c8ffd6; color: #111; border-color: #c8ffd6; }

        .ez-banner-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 28px;
          color: #f0ede8;
          line-height: 1.1;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }
        @media (min-width: 640px) { .ez-banner-title { font-size: 40px; } }
        .ez-banner-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 24px;
          margin-top: 16px;
        }
        .ez-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'Space Mono', monospace;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #f0ede8;
          border: 2px solid #f0ede8;
          padding: 6px 12px;
        }

        /* ── Stat Cards ── */
        .ez-stats {
          display: grid;
          grid-template-columns: 1fr;
          gap: 3px;
          background: #111;
          border: 3px solid #111;
          margin-top: 24px;
        }
        @media (min-width: 640px) {
          .ez-stats { grid-template-columns: 1fr 1fr 1fr; }
        }
        @media (min-width: 1024px) {
          .ez-stats { grid-template-columns: repeat(5, 1fr); }
        }
        .ez-stat {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          background: #f0ede8;
        }
        .ez-stat-icon {
          width: 48px;
          height: 48px;
          border: 3px solid #111;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #111;
          color: #f0ede8;
        }
        .ez-stat-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #555;
          margin-bottom: 4px;
        }
        .ez-stat-value {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #111;
        }

        /* ── Sections ── */
        .ez-section {
          margin-top: 32px;
          border: 3px solid #111;
          background: #f0ede8;
        }
        .ez-section-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 16px 20px;
          border-bottom: 3px solid #111;
          background: #111;
          color: #f0ede8;
        }
        .ez-section-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .ez-section-body {
          padding: 24px;
          font-family: 'Space Mono', monospace;
          font-weight: 700;
          font-size: 14px;
          line-height: 1.6;
          color: #111;
        }

        /* ── Rules preview fade ── */
        .ez-rules-preview {
          overflow: hidden;
          white-space: pre-line;
          line-height: 1.6;
          transition: max-height 0.35s ease;
        }
        .ez-rules-preview.collapsed {
          max-height: 4.8em;
          -webkit-mask-image: linear-gradient(to bottom, #111 50%, transparent 100%);
          mask-image: linear-gradient(to bottom, #111 50%, transparent 100%);
        }
        .ez-rules-preview.expanded {
          max-height: 9999px;
          -webkit-mask-image: none;
          mask-image: none;
        }
        .ez-see-more-btn {
          margin-top: 14px;
          background: none;
          border: 2px solid #111;
          font-family: 'Space Mono', monospace;
          font-weight: 700;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #111;
          padding: 6px 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .ez-see-more-btn:hover {
          background: #111;
          color: #f0ede8;
        }

        /* ── Submit block ── */
        .ez-submit-wrap { margin-top: 32px; }

        /* ── Assets link ── */
        .ez-assets {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
          background: #111;
          color: #f0ede8;
          border: 3px solid #111;
          text-decoration: none;
          margin-top: 32px;
        }
        .ez-assets:hover {
          background: #fafac8;
          color: #111;
        }
        .ez-assets:active { transform: translate(2px, 2px); }
        .ez-assets-icon {
          width: 48px;
          height: 48px;
          border: 3px solid currentColor;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ez-assets-label {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 18px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .ez-assets-sub {
          font-family: 'Space Mono', monospace;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 4px;
        }
        .ez-assets-row { display: flex; align-items: center; gap: 16px; }

        /* ── Leaderboard section ── */
        .ez-lb-wrap { margin-top: 32px; }

        /* ── Vote iframe section ── */
        .ez-vote-wrap {
          margin-top: 32px;
          border: 3px solid #111;
          background: #f0ede8;
        }
        .ez-vote-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 16px 20px;
          border-bottom: 3px solid #111;
          background: #111;
          color: #f0ede8;
          flex-wrap: wrap;
        }
        .ez-vote-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .ez-vote-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .ez-vote-live-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 5px 10px;
          border: 2px solid #fafac8;
        }
        .ez-vote-pill-open {
          background: #fafac8;
          color: #111;
          border-color: #fafac8;
        }
        .ez-vote-live-dot {
          width: 6px;
          height: 6px;
          background: #111;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .ez-vote-frame-outer {
          position: relative;
          width: 100%;
          height: 600px;
          background: #fff;
          overflow: hidden;
          border-bottom: 3px solid #111;
        }
        @media (min-width: 640px) {
          .ez-vote-frame-outer { height: 700px; }
        }
        @media (min-width: 1024px) {
          .ez-vote-frame-outer { height: 800px; }
        }
        .ez-vote-frame-outer iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: none;
          display: block;
          background: #fff;
        }
        .ez-vote-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 20px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #555;
          flex-wrap: wrap;
        }
        .ez-vote-footer-link {
          color: #111;
          text-decoration: underline;
          text-decoration-style: dotted;
        }

        /* ── Fixed CTA bar ── */
        .ez-cta-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: #f0ede8;
          border-top: 3px solid #111;
          z-index: 50;
          padding: 16px 24px;
        }
        @media (min-width: 1024px) { .ez-cta-bar { left: 288px; } }
        .ez-cta-inner {
          max-width: 860px;
          margin: 0 auto;
          display: flex;
          justify-content: center;
        }
        .ez-cta-btn {
          width: 100%;
          padding: 18px 24px;
          background: #111;
          color: #f0ede8;
          border: 3px solid #111;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          transition: none;
        }
        .ez-cta-btn:hover {
          background: #f0ede8;
          color: #111;
        }
        .ez-cta-btn:active { transform: translate(2px, 2px); }
        .ez-cta-btn:disabled { opacity: 0.5; pointer-events: none; }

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
          border-bottom: 3px solid #111;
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
      `}</style>

      <Toaster richColors position="top-center" />

      <div className="ez-page">
        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <AnimatePresence>
          {showSuccessAnim && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="ez-overlay"
            >
              <div className="ez-overlay-card">
                <div className="ez-overlay-icon">
                  <CheckCircle2 size={40} strokeWidth={3} color="#111" />
                </div>
                <div className="ez-overlay-title">YOU'RE IN.</div>
                <div className="ez-overlay-sub">REGISTRATION CONFIRMED</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="ez-main-wrap">
          {/* Top Navbar hidden on desktop */}
          <div className="lg:hidden">
            <TopNavbar user={user} onMenuClick={() => setDrawerOpen(true)} />
          </div>

          {/* Ticker */}
          <div className="ez-ticker">
            <span className="ez-ticker-track">
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; TOURNAMENT COMING SOON &nbsp;•&nbsp;&nbsp;
              NO MORE ₹200 GIGS &nbsp;•&nbsp; NO MORE SCAMMERS &nbsp;•&nbsp; NO MORE BEGGING FOR WORK &nbsp;•&nbsp; YOUR TALENT. YOUR PRICE. &nbsp;•&nbsp; TOURNAMENT COMING SOON &nbsp;•&nbsp;
            </span>
          </div>

          <main className="ez-main">
            <div className="ez-inner">

              {/* Banner */}
              <div className="ez-banner">
                <div className="ez-banner-img-wrap">
                  <img src={tournament.banner || "/fallback.jpg"} alt="banner" />
                </div>
                <div className="ez-banner-content">
                  <div className="ez-badges">
                    <StatusBadge status={tournament.status} />
                    {tournament.label && (
                      <span className="ez-badge">{tournament.label}</span>
                    )}
                  </div>
                  <div className="ez-banner-title">{tournament.title || "UNTITLED CONTEST"}</div>
                  <div className="ez-banner-meta">
                    <div className="ez-meta-item">
                      <Users size={16} strokeWidth={3} />
                      {tournament.current_count || 0} / {tournament.max_participants || 1}
                    </div>
                    <div className="ez-meta-item">
                      <Clock size={16} strokeWidth={3} />
                      {tournament.status === TournamentCompleted
                        ? `ENDED ${new Date(tournament.end_time).toLocaleDateString()}`
                        : timeLeft}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stat Cards — 3 base + 2 new date cards */}
              <div className="ez-stats">
                <div className="ez-stat">
                  <div className="ez-stat-icon"><Layers size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">CATEGORY</div>
                    <div className="ez-stat-value">{tournament.category || "GENERAL"}</div>
                  </div>
                </div>

                <div className="ez-stat">
                  <div className="ez-stat-icon"><Users size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">MAX CAPACITY</div>
                    <div className="ez-stat-value">{tournament.max_participants || "N/A"}</div>
                  </div>
                </div>

                <div className="ez-stat">
                  <div className="ez-stat-icon">
                    {tournament.type === "vote_based" || tournament.type === "vote"
                      ? <Vote size={20} strokeWidth={3} />
                      : <Scale size={20} strokeWidth={3} />}
                  </div>
                  <div>
                    <div className="ez-stat-label">SELECTION</div>
                    <div className="ez-stat-value">{tournament.type?.replace("_", " ") || "JUDGING"}</div>
                  </div>
                </div>

                {/* NEW — Contest Starts */}
                <div className="ez-stat">
                  <div className="ez-stat-icon"><CalendarClock size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">CONTEST STARTS</div>
                    <div className="ez-stat-value">{formatDate(tournament.start_time)}</div>
                  </div>
                </div>

                {/* NEW — Submissions Open Till */}
                <div className="ez-stat">
                  <div className="ez-stat-icon"><Clock size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">SUBMISSIONS TILL</div>
                    <div className="ez-stat-value">{formatDate(tournament.end_time)}</div>
                  </div>
                </div>
              </div>

              {/* Rules & Brief — preview with See More */}
              <div className="ez-section">
                <div className="ez-section-header">
                  <Trophy size={16} strokeWidth={3} />
                  <span className="ez-section-title">TASK &amp; RULES</span>
                </div>
                <div className="ez-section-body">
                  <div className={`ez-rules-preview ${rulesExpanded ? "expanded" : "collapsed"}`}>
                    {tournament.description || "No description provided for this tournament."}
                  </div>
                  {descriptionLong && (
                    <button
                      className="ez-see-more-btn"
                      onClick={() => setRulesExpanded(prev => !prev)}
                    >
                      {rulesExpanded ? "← SEE LESS" : "SEE MORE →"}
                    </button>
                  )}
                </div>
              </div>

              {/* Submit Design */}
              {registered && tournament.status === TournamentActive && (
                <div className="ez-submit-wrap">
                  <SubmitDesign
                    tournamentId={id}
                    mediaType={tournament.media_type || tournament.type}
                  />
                </div>
              )}

              {/* Assets */}
              <a
                href={tournament.assets_link || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="ez-assets"
              >
                <div className="ez-assets-row">
                  <div className="ez-assets-icon">
                    <FolderOpen size={24} strokeWidth={3} />
                  </div>
                  <div>
                    <div className="ez-assets-label">RESOURCE DRIVE</div>
                    <div className="ez-assets-sub">DOWNLOAD PROJECT FILES →</div>
                  </div>
                </div>
              </a>

              {/* Vote iframe */}
              {(tournament.type === "vote_based" || tournament.type === "vote") && tournament.slug && (
                <div className="ez-vote-wrap">
                  <div className="ez-vote-header">
                    <div className="ez-vote-header-left">
                      <Vote size={18} strokeWidth={3} />
                      <span className="ez-vote-title">CAST YOUR VOTE</span>
                    </div>
                    <div className="ez-vote-live-pill ez-vote-pill-open">
                      <motion.span
                        className="ez-vote-live-dot"
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                      />
                      LIVE
                    </div>
                  </div>

                  <div className="ez-vote-frame-outer">
                    <iframe
                      src={`/vote/${tournament.slug}`}
                      title="Cast your vote"
                    />
                  </div>

                  <div className="ez-vote-footer">
                    <span>ONE VOTE PER EDITOR · NO TAKEBACKS</span>
                    <a
                      href={`/vote/${tournament.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ez-vote-footer-link"
                    >
                      OPEN IN NEW TAB →
                    </a>
                  </div>
                </div>
              )}

              {/* Leaderboard */}
              <div className="ez-lb-wrap">
                <Leaderboard
                  leaderboard={leaderboard}
                  is_judging_completed={leaderboardMeta.is_judging_completed}
                  result_time={leaderboardMeta.result_time}
                  is_live={leaderboardMeta.is_live}
                />
              </div>

            </div>
          </main>

          {/* Fixed CTA bar */}
          {!registered && tournament.status !== TournamentCompleted && (
            <div className="ez-cta-bar">
              <div className="ez-cta-inner">
                {isLoggedIn === false ? (
                  <button
                    onClick={() => router.push("/login")}
                    className="ez-cta-btn"
                  >
                    <LogIn size={20} strokeWidth={3} />
                    LOGIN TO JOIN THIS CONTEST →
                  </button>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={registering || showSuccessAnim || isLoggedIn === null}
                    className="ez-cta-btn"
                  >
                    {registering ? (
                      "PROCESSING ENTRY..."
                    ) : (
                      <>
                        <UserPlus size={20} strokeWidth={3} />
                        JOIN THIS CONTEST →
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}