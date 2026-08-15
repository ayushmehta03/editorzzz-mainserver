"use client";

import { useEffect, useState, type ReactNode } from "react";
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
import { GiSkills } from "react-icons/gi";

const TournamentCompleted = "completed";
const TournamentActive    = "active";
const TournamentUpcoming  = "upcoming";
const TournamentJudging   = "judging";
const TournamentVoting    = "voting";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; icon: ReactNode; cls: string }> = {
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
          .toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
          .toUpperCase()
      : "TBA";

  const descriptionLong = tournament.description && tournament.description.length > 200;
  const capacityPercent = Math.min(
    ((tournament.current_count || 0) / (tournament.max_participants || 1)) * 100,
    100
  );

  const requiredSkills: string[] = Array.isArray(tournament.skills)
    ? tournament.skills.filter((s: any) => typeof s === "string" && s.trim().length > 0)
    : [];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

        /* ── Base ── */
        .ez-page {
          min-height: 100vh;
          background:
            linear-gradient(rgba(17,17,17,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(17,17,17,0.035) 1px, transparent 1px),
            #f0ede8;
          background-size: 34px 34px;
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
          max-width: 960px;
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
          border: 2px solid #111;
          border-radius: 14px;
          padding: 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
        .ez-overlay-icon {
          width: 80px;
          height: 80px;
          border: 2px solid #111;
          border-radius: 16px;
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
          letter-spacing: 0;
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
          border-radius: 999px;
        }

        /* ── Banner ── */
        .ez-banner {
          border: 2px solid #111;
          border-radius: 16px;
          display: grid;
          background: #111;
          overflow: hidden;
          position: relative;
        }
        @media (min-width: 820px) {
          .ez-banner {
            grid-template-columns: minmax(0, 1fr) minmax(300px, 0.78fr);
          }
        }
        .ez-banner-img-wrap {
          position: relative;
          width: 100%;
          height: 230px;
          background: #111;
        }
        .ez-banner-img-wrap::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(17,17,17,0.04), rgba(17,17,17,0.42));
          pointer-events: none;
        }
        @media (min-width: 640px) { .ez-banner-img-wrap { height: 330px; } }
        @media (min-width: 820px) {
          .ez-banner-img-wrap {
            height: auto;
            min-height: 430px;
            order: 2;
          }
        }
        .ez-banner-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0.9;
        }
        .ez-banner-content {
          position: relative;
          isolation: isolate;
          padding: 24px;
          background:
            radial-gradient(circle at 12% 14%, rgba(250,250,200,0.14), transparent 28%),
            linear-gradient(135deg, #111 0%, #111 58%, #191919 58%, #191919 100%);
          display: flex;
          flex-direction: column;
          justify-content: center;
          overflow: hidden;
        }
        @media (min-width: 820px) {
          .ez-banner-content {
            min-height: 430px;
            padding: 32px;
          }
        }
        .ez-banner-content::after {
          content: "FRAME";
          position: absolute;
          right: -18px;
          bottom: -18px;
          z-index: -1;
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(72px, 12vw, 150px);
          font-weight: 900;
          line-height: 0.8;
          color: rgba(240,237,232,0.045);
          letter-spacing: 0;
          pointer-events: none;
        }
        .ez-dossier-tag {
          width: fit-content;
          margin-bottom: 18px;
          border-radius: 999px;
          background: rgba(240,237,232,0.12);
          color: #fafac8;
          padding: 8px 12px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.16em;
        }
        .ez-badges { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
        .ez-badge {
          background: #f0ede8;
          color: #111;
          border: none;
          border-radius: 999px;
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
          line-height: 0.98;
          text-transform: uppercase;
          letter-spacing: 0;
        }
        @media (min-width: 640px) { .ez-banner-title { font-size: 46px; } }
        .ez-banner-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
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
          background: rgba(240,237,232,0.12);
          border-radius: 999px;
          padding: 8px 12px;
        }
        .ez-hero-meter {
          margin-top: 22px;
          max-width: 420px;
        }
        .ez-hero-meter-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 8px;
          color: #b7b3ac;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }
        .ez-hero-meter-track {
          height: 10px;
          border-radius: 999px;
          background: rgba(240,237,232,0.18);
          overflow: hidden;
        }
        .ez-hero-meter-fill {
          height: 100%;
          border-radius: inherit;
          background: #fafac8;
        }

        /* ── Stat Cards ── */
        .ez-stats {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
          margin-top: 24px;
          position: relative;
        }
        @media (min-width: 560px) {
          .ez-stats { grid-template-columns: repeat(3, 1fr); }
        }
        .ez-stat {
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 16px;
          background: #fffdf8;
          border: 1px solid rgba(17,17,17,0.35);
          border-radius: 12px;
          position: relative;
          overflow: hidden;
        }
        .ez-stat::after {
          content: "";
          position: absolute;
          right: -18px;
          bottom: -18px;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: rgba(250,250,200,0.72);
          z-index: 0;
        }
        .ez-stat > * { position: relative; z-index: 1; }
        .ez-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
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
          letter-spacing: 0;
          color: #111;
        }

        /* ── Required Skills block ── */
        .ez-skills-block {
          margin-top: 12px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #fffdf8;
          border: 1px solid rgba(17,17,17,0.35);
          border-radius: 12px;
          position: relative;
          overflow: hidden;
        }
        .ez-skills-block::after {
          content: "";
          position: absolute;
          right: -18px;
          bottom: -18px;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: rgba(250,250,200,0.72);
          z-index: 0;
        }
        .ez-skills-header {
          display: flex;
          align-items: center;
          gap: 10px;
          position: relative;
          z-index: 1;
        }
        .ez-skills-header-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #111;
          color: #f0ede8;
        }
        .ez-skills-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #555;
        }
        .ez-skills-count {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          color: #111;
        }
        .ez-skills-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          position: relative;
          z-index: 1;
        }
        .ez-skill-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #111;
          color: #f0ede8;
          border-radius: 999px;
          padding: 8px 14px;
          font-family: 'Space Mono', monospace;
          font-weight: 700;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          white-space: nowrap;
        }

        /* ── Sections ── */
        .ez-section {
          margin-top: 32px;
          border: 2px solid #111;
          border-radius: 0 18px 18px 18px;
          background: #fffdf8;
          overflow: hidden;
          position: relative;
        }
        .ez-section::before {
          content: "BRIEF";
          position: absolute;
          top: 0;
          right: 18px;
          transform: translateY(-50%);
          background: #fafac8;
          color: #111;
          border-radius: 999px;
          padding: 5px 10px;
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.14em;
        }
        .ez-section-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 16px 20px;
          background: #fffdf8;
          color: #111;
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
          border: none;
          border-radius: 999px;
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
          background: #fafac8;
          color: #111;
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
          border-radius: 14px;
          position: relative;
          overflow: hidden;
          text-decoration: none;
          margin-top: 32px;
        }
        .ez-assets:hover {
          background: #fafac8;
          color: #111;
        }
        .ez-assets::after {
          content: "FILES";
          position: absolute;
          right: 18px;
          top: 50%;
          transform: translateY(-50%);
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 48px;
          color: rgba(240,237,232,0.08);
          pointer-events: none;
        }
        .ez-assets:hover::after { color: rgba(17,17,17,0.06); }
        .ez-assets:active { transform: translate(2px, 2px); }
        .ez-assets-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(240,237,232,0.12);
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
        .ez-lb-wrap {
          margin-top: 32px;
          display: flex;
          justify-content: center;
          width: 100%;
        }
        .ez-lb-wrap > * {
          width: 100%;
          max-width: 720px;
        }

        /* ── Vote iframe section ── */
        .ez-vote-wrap {
          margin-top: 32px;
          border: 2px solid #111;
          border-radius: 14px;
          background: #fffdf8;
          overflow: hidden;
        }
        .ez-vote-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 16px 20px;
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
          border-radius: 999px;
        }
        .ez-vote-pill-open {
          background: #fafac8;
          color: #111;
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
          border-top: 1px solid rgba(17,17,17,0.35);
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
          border: none;
          border-radius: 12px;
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
          transition: background 0.15s, color 0.15s;
        }
        .ez-cta-btn:hover {
          background: #fafac8;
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
                  <div className="ez-dossier-tag">Contest Dossier</div>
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
                  <div className="ez-hero-meter">
                    <div className="ez-hero-meter-top">
                      <span>Entry pressure</span>
                      <span>{Math.round(capacityPercent)}% filled</span>
                    </div>
                    <div className="ez-hero-meter-track">
                      <motion.div
                        className="ez-hero-meter-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${capacityPercent}%` }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="ez-stats">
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

                {/* Submissions Open Till — now with time */}
                <div className="ez-stat">
                  <div className="ez-stat-icon"><Clock size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">SUBMISSIONS TILL</div>
                    <div className="ez-stat-value">{formatDate(tournament.end_time)}</div>
                  </div>
                </div>

                {/* Result Time */}
                <div className="ez-stat">
                  <div className="ez-stat-icon"><BadgeCheck size={20} strokeWidth={3} /></div>
                  <div>
                    <div className="ez-stat-label">RESULT TIME</div>
                    <div className="ez-stat-value">{formatDate(leaderboardMeta.result_time)}</div>
                  </div>
                </div>
              </div>

              {/* Required Skills — only rendered when the tournament actually specifies any */}
              {requiredSkills.length > 0 && (
                <div className="ez-skills-block">
                  <div className="ez-skills-header">
                    <div className="ez-skills-header-icon">
                      <GiSkills size={20} />
                    </div>
                    <div>
                      <div className="ez-skills-label">
                        {requiredSkills.length === 1 ? "SKILL REQUIRED" : "SKILLS REQUIRED"}
                      </div>
                      <div className="ez-skills-count">
                        {requiredSkills.length} {requiredSkills.length === 1 ? "TOOL" : "TOOLS"}
                      </div>
                    </div>
                  </div>
                  <div className="ez-skills-chips">
                    {requiredSkills.map((skill, i) => (
                      <span key={`${skill}-${i}`} className="ez-skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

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