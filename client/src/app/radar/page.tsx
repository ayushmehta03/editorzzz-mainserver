"use client";

import { useEffect, useState } from "react";
import { Radar as RadarIcon, Lock, Zap, Users, Trophy, ChevronRight } from "lucide-react";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import { getMe } from "@/lib/api";

export default function RadarPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function load() {
      try {
        const me = await getMe();
        setUser(me.user || me);
      } catch {}
    }
    load();
  }, []);

  const steps = [
    {
      number: "01",
      icon: Trophy,
      title: "Win Frames",
      body: "Enter contests. Submit your best work. Every Frame you win raises your Frequency score.",
    },
    {
      number: "02",
      icon: Zap,
      title: "Raise Your Frequency",
      body: "Frequency is your rank on Editorzzz. The higher it goes, the louder your Signal gets.",
    },
    {
      number: "03",
      icon: Users,
      title: "Get on the Radar",
      body: "Once our hiring platform launches, top-Frequency editors get indexed first. Verified clients find you — not the other way around.",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',monospace]">
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex flex-1 flex-col lg:ml-72">
        <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />

        <main className="flex-1 px-6 lg:px-10 py-8 max-w-[860px] mx-auto w-full">

          {/* Hero Block */}
          <div className="border-[3px] border-[#111111] bg-[#111111] text-[#f0ede8] p-8 md:p-12 mb-0">
            <div className="flex items-start gap-4 mb-6">
              <RadarIcon size={40} strokeWidth={2.5} className="text-[#fafac8] flex-shrink-0 mt-1" />
              <div>
                <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-2">
                  Hiring Platform
                </p>
                <h1 className="font-['Space_Grotesk',sans-serif] font-black text-[clamp(32px,6vw,52px)] uppercase tracking-tight leading-none">
                  RADAR
                </h1>
              </div>
            </div>
            <p className="font-['Space_Mono',monospace] text-[13px] leading-[1.8] text-[#f0ede8] opacity-80 max-w-xl">
              No more cold pitching. No more begging in comment sections. Radar is where verified clients come to find editors — and the best-performing editors get seen first.
            </p>
          </div>

          {/* Coming Soon Banner */}
          <div className="border-[3px] border-[#111111] border-t-0 bg-[#fafac8] px-8 py-5 flex items-center justify-between gap-4 flex-wrap mb-8">
            <div className="flex items-center gap-3">
              <Lock size={18} strokeWidth={3} className="text-[#111111] flex-shrink-0" />
              <span className="font-['Space_Grotesk',sans-serif] font-black text-[13px] uppercase tracking-[0.06em]">
                Launching December 2026
              </span>
            </div>
            <span className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.1em] text-[#555555]">
              Start building your Frequency now
            </span>
          </div>

          {/* What is Radar */}
          <div className="border-b-[3px] border-[#111111] pb-6 mb-0">
            <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-2">
              What is it?
            </p>
            <h2 className="font-['Space_Grotesk',sans-serif] font-black text-2xl uppercase tracking-tight">
              The road we never had
            </h2>
          </div>

          <div className="border-[3px] border-[#111111] border-t-0 mb-8">
            {[
              "Verified clients only — zero scammers, zero fake budgets.",
              "No bidding wars — clients find you based on your Frequency rank.",
              "Your rate, your terms — Editorzzz enforces a fair pricing floor.",
              "No ₹200 gigs. Not here. Not ever.",
            ].map((line, i) => (
              <div
                key={i}
                className="flex items-start gap-4 px-6 py-4 border-b-[2px] border-[#111111] last:border-b-0 hover:bg-[#fafac8] transition-none"
              >
                <span className="font-['Space_Grotesk',sans-serif] font-black text-[11px] text-[#555555] flex-shrink-0 mt-[2px]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-['Space_Mono',monospace] text-[12px] font-bold text-[#111111] leading-relaxed">
                  {line}
                </p>
              </div>
            ))}
          </div>

          {/* How to get on it */}
          <div className="border-b-[3px] border-[#111111] pb-6 mb-0">
            <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-2">
              The Roadmap
            </p>
            <h2 className="font-['Space_Grotesk',sans-serif] font-black text-2xl uppercase tracking-tight">
              How to get on Radar
            </h2>
          </div>

          <div className="border-[3px] border-[#111111] border-t-0 mb-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="flex border-b-[2px] border-[#111111] last:border-b-0">
                  <div className="w-16 flex-shrink-0 flex items-center justify-center border-r-[2px] border-[#111111] bg-[#111111] text-[#f0ede8]">
                    <span className="font-['Space_Grotesk',sans-serif] font-black text-[13px] tracking-[0.05em]">
                      {step.number}
                    </span>
                  </div>
                  <div className="flex-1 p-5 flex items-start gap-4">
                    <Icon size={20} strokeWidth={3} className="flex-shrink-0 mt-[2px]" />
                    <div>
                      <h3 className="font-['Space_Grotesk',sans-serif] font-black text-[15px] uppercase tracking-tight mb-1">
                        {step.title}
                      </h3>
                      <p className="font-['Space_Mono',monospace] text-[11px] text-[#555555] leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* User Frequency Snapshot */}
          {user && (
            <div className="border-[3px] border-[#111111] mb-8">
              <div className="bg-[#111111] text-[#f0ede8] px-6 py-3 font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.12em]">
                // Your Current Standing
              </div>
              <div className="grid grid-cols-2">
                <div className="p-6 border-r-[2px] border-[#111111]">
                  <p className="font-['Space_Mono',monospace] text-[9px] font-bold uppercase tracking-[0.12em] text-[#555555] mb-2">
                    Frequency Score
                  </p>
                  <p className="font-['Space_Grotesk',sans-serif] font-black text-4xl text-[#111111]">
                    {user?.frequency_score ?? 0}
                  </p>
                </div>
                <div className="p-6">
                  <p className="font-['Space_Mono',monospace] text-[9px] font-bold uppercase tracking-[0.12em] text-[#555555] mb-2">
                    Radar Status
                  </p>
                  <p className="font-['Space_Grotesk',sans-serif] font-black text-[15px] uppercase tracking-tight text-[#111111] mt-1">
                    Shadowed
                  </p>
                  <p className="font-['Space_Mono',monospace] text-[10px] text-[#555555] mt-1">
                    Algorithm drops Dec 2026
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="border-[3px] border-[#111111] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-['Space_Grotesk',sans-serif] font-black text-xl uppercase tracking-tight mb-1">
                Start now. Get seen first.
              </h3>
              <p className="font-['Space_Mono',monospace] text-[11px] text-[#555555]">
                The editors with the highest Frequency when Radar launches get indexed first.
              </p>
            </div>
            <a
              href="/contests"
              className="flex items-center gap-2 bg-[#111111] text-[#f0ede8] border-[2px] border-[#111111] px-6 py-3 font-['Space_Grotesk',sans-serif] font-black text-[12px] uppercase tracking-[0.08em] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none whitespace-nowrap"
            >
              Enter a Frame <ChevronRight size={14} strokeWidth={3} />
            </a>
          </div>

        </main>
      </div>
    </div>
  );
}