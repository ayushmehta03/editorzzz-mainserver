"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast, Toaster } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Clock, Vote } from "lucide-react";
import AppDrawer from "@/components/SideDrawer";
import TopNavbar from "@/components/Navbar";
import { getMe, getVotingTournamentBySlug, getVote, castVote } from "@/lib/api";

function useCountdownParts(targetIso: string) {
  const [parts, setParts] = useState({ d: 0, h: 0, m: 0, s: 0, reached: false });

  useEffect(() => {
    if (!targetIso) return;

    function compute() {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (diff <= 0) {
        setParts({ d: 0, h: 0, m: 0, s: 0, reached: true });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      setParts({
        d: Math.floor(totalSec / 86400),
        h: Math.floor((totalSec % 86400) / 3600),
        m: Math.floor((totalSec % 3600) / 60),
        s: totalSec % 60,
        reached: false,
      });
    }

    compute();
    const interval = setInterval(compute, 1000);
    return () => clearInterval(interval);
  }, [targetIso]);

  return parts;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function VotingNotStarted({
  startTime,
  title,
  onReached,
}: {
  startTime: string;
  title: string;
  onReached: () => void;
}) {
  const { d, h, m, s, reached } = useCountdownParts(startTime);

  useEffect(() => {
    if (reached) onReached();
  }, [reached, onReached]);

  const dateObj = new Date(startTime);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateStr = `${dateObj.getDate()} ${months[dateObj.getMonth()]}, ${dateObj.getFullYear()}`;
  let hh = dateObj.getHours();
  const ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12 || 12;
  const timeStr = `${hh}:${String(dateObj.getMinutes()).padStart(2, "0")} ${ampm}`;

  const units = [
    { label: "DAYS", value: d },
    { label: "HRS", value: h },
    { label: "MIN", value: m },
    { label: "SEC", value: s },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f0ede8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "'Space Mono', monospace",
        color: "#111111",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
        @keyframes vote-ring-1 { 0%,100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.6); opacity: 0; } }
        @keyframes vote-ring-2 { 0%,100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(2); opacity: 0; } }
      `}</style>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        style={{
          width: "100%",
          maxWidth: 480,
          border: "3px solid #111111",
          background: "#f0ede8",
        }}
      >
        {/* Header strip */}
        <div
          style={{
            background: "#111111",
            color: "#f0ede8",
            padding: "20px 24px",
            borderBottom: "3px solid #111111",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.16em",
              color: "#888888",
              marginBottom: 6,
            }}
          >
            Hall of Fame
          </p>
          <h1
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 900,
              fontSize: "clamp(18px, 5vw, 24px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              lineHeight: 1.1,
            }}
          >
            {title || "TOURNAMENT"}
          </h1>
        </div>

        {/* Body */}
        <div
          style={{
            padding: "40px 24px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          {/* Animated vote icon with pulsing rings */}
          <div style={{ position: "relative", width: 72, height: 72 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                border: "2px solid #111111",
                borderRadius: "50%",
                animation: "vote-ring-1 2.2s ease-out infinite",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                border: "2px solid #111111",
                borderRadius: "50%",
                animation: "vote-ring-2 2.2s ease-out infinite 0.4s",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "#111111",
                border: "3px solid #111111",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Vote size={28} strokeWidth={2.5} color="#fafac8" />
            </div>
          </div>

          <div style={{ textAlign: "center" }}>
            <p
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 900,
                fontSize: "clamp(15px, 4vw, 18px)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                marginBottom: 8,
              }}
            >
              Voting hasn't opened yet
            </p>
            <p
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                color: "#555555",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                lineHeight: 1.6,
              }}
            >
              The arena opens soon. Come back and make your pick count.
            </p>
          </div>

          {/* Countdown grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 2,
              width: "100%",
              border: "3px solid #111111",
              background: "#111111",
            }}
          >
            {units.map((u, i) => (
              <div
                key={i}
                style={{
                  background: "#f0ede8",
                  padding: "16px 4px",
                  textAlign: "center",
                }}
              >
                <motion.div
                  key={u.value}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 900,
                    fontSize: "clamp(22px, 6vw, 32px)",
                    lineHeight: 1,
                    color: "#111111",
                  }}
                >
                  {pad(u.value)}
                </motion.div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "#888888",
                    marginTop: 6,
                  }}
                >
                  {u.label}
                </div>
              </div>
            ))}
          </div>

          {/* Exact start time */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: "2px solid #111111",
              background: "#fafac8",
              padding: "10px 16px",
            }}
          >
            <Clock size={13} strokeWidth={3} color="#111111" />
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#111111",
              }}
            >
              Opens {dateStr} · {timeStr}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function VotingPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isFramed, setIsFramed] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [tournament, setTournament] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingStatus, setVotingStatus] = useState<"upcoming" | "active" | "ended">("active");
  const [voting, setVoting] = useState<string | null>(null);

  useEffect(() => {
    setIsFramed(window.self !== window.top);
    async function init() {
      try {
        const me = await getMe();
        setUser(me.user || me);
      } catch {}
      await loadData();
    }
    init();
  }, []);

  const loadData = useCallback(async (silent = false) => {
    if (!slug) return;
    try {
      if (!silent) setLoading(true);
      const tournamentRes = await getVotingTournamentBySlug(slug);
      setTournament(tournamentRes);

      if (tournamentRes?.id) {
        const now = Date.now();
        const start = new Date(tournamentRes.voting_start_time).getTime();
        const end = new Date(tournamentRes.voting_end_time).getTime();

        if (now < start) {
          setVotingStatus("upcoming");
        } else {
          if (now > end) setVotingStatus("ended");
          else setVotingStatus("active");

          const subsRes = await getVote(tournamentRes.id);
          const subs = Array.isArray(subsRes) ? subsRes : subsRes?.data || [];
          subs.sort((a: any, b: any) => (b.votes || 0) - (a.votes || 0));
          setSubmissions(subs);
        }
      }
    } catch (err: any) {
      if (!silent) toast.error("FAILED TO LOAD DATA");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [slug]);

  const handleVote = async (sub: any) => {
    if (!tournament?.id || votingStatus !== "active" || sub.is_voted || voting) return;
    setVoting(sub.id);
    try {
      await castVote(tournament.id, sub.id);
      toast.success("VOTE COUNTED");
      await loadData(true);
    } catch (err: any) {
      toast.error("VOTE FAILED");
    } finally {
      setVoting(null);
    }
  };

  const totalVotes = submissions.reduce((acc, s) => acc + (s.votes || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ede8] flex items-center justify-center p-4">
        <div className="font-['Space_Grotesk',_sans-serif] text-lg sm:text-xl font-black uppercase tracking-widest text-[#111111] animate-pulse text-center">
          LOADING...
        </div>
      </div>
    );
  }

  if (votingStatus === "upcoming" && tournament) {
    return (
      <VotingNotStarted
        startTime={tournament.voting_start_time}
        title={tournament.title}
        onReached={() => loadData()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace]">
      <Toaster position="bottom-center" richColors />
      
      {!isFramed && (
        <>
          <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
          <div className="lg:ml-72">
            <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />
          </div>
        </>
      )}

      <div className={isFramed ? "" : "lg:ml-72"}>
        <main className="max-w-[860px] mx-auto p-2 sm:p-4">
          
          {/* Header */}
          <div className="border-[2px] border-[#111111] bg-[#fff] p-4 sm:p-6 mb-4 text-center">
            <h1 className="text-xl sm:text-2xl font-black uppercase font-['Space_Grotesk',_sans-serif] leading-tight">
              {tournament?.title || "TOURNAMENT"}
            </h1>
            <p className="mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#555555]">
              {submissions.length} ENTRIES <span className="mx-1">•</span> {totalVotes} VOTES
            </p>
          </div>

          {/* Submission Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[2px] bg-[#111111] border-[2px] border-[#111111]">
            {submissions.map((sub, idx) => {
              const isVideo =
                sub.media_url.includes("/video/upload/") ||
                /\.(mp4|webm|mov)$/i.test(sub.media_url);

              const pct = totalVotes > 0 ? Math.round((sub.votes / totalVotes) * 100) : 0;

              return (
                <div key={sub.id} className="bg-[#f0ede8] p-3 flex flex-col">

                  {/* ── Media: pure natural dimensions, no cropping, no cap ── */}
                  <div className="w-full border-[2px] border-[#111111] mb-3 bg-[#111111] overflow-hidden">
                    {isVideo ? (
                      <video
                        src={sub.media_url}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-auto block"
                      />
                    ) : (
                      <img
                        src={sub.media_url}
                        alt={sub.username}
                        className="w-full h-auto block"
                      />
                    )}
                  </div>

                  {/* Meta */}
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-black uppercase text-xs sm:text-sm truncate pr-2">
                      #{idx + 1} {sub.username}
                    </span>
                    <span className="font-bold text-[10px] shrink-0 bg-[#111111] text-[#f0ede8] px-1.5 py-0.5 border-[1px] border-[#111111]">
                      {sub.votes} VTS
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 border-[2px] border-[#111111] bg-[#fff] mb-3 mt-auto">
                    <div
                      className="h-full bg-[#111111] transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Vote Button */}
                  <button
                    onClick={() => handleVote(sub)}
                    disabled={sub.is_voted || !!voting || votingStatus !== "active"}
                    className="w-full py-2 sm:py-2.5 text-xs font-black uppercase tracking-widest bg-[#111111] text-[#f0ede8] hover:bg-[#fafac8] hover:text-[#111111] border-[2px] border-[#111111] transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sub.is_voted ? "VOTED ✓" : votingStatus !== "active" ? "CLOSED" : "VOTE NOW"}
                  </button>

                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}