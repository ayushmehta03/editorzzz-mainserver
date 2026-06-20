"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMyTournaments, getMe } from "@/lib/api";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import EditorzzzLoader from "@/components/EditorzzzLoader";
import {
  Trophy,
  Calendar,
  FolderX,
  ExternalLink
} from "lucide-react";
export default function MyContestsPage() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    async function loadData() {
      try {
        const me = await getMe();
        setUser(me.user || me);
        const res = await getMyTournaments();
        setTournaments(res.tournaments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);
  return (
    <div className="flex min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace]">
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
      <div className="flex flex-1 flex-col lg:ml-72">
        {/* lg:hidden hides the mobile navbar on desktop sizes */}
        <div className="lg:hidden">
          <TopNavbar
            onMenuClick={() => setDrawerOpen(true)}
            user={user}
          />
        </div>
        <main className="flex-1 px-6 lg:px-10 py-8 w-full max-w-[860px] mx-auto">
          <div>
            
            {/* Brutalist Header */}
            <div className="border-b-[3px] border-[#111111] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h1 className="text-4xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight text-[#111111] flex items-center gap-3">
                <Trophy size={32} strokeWidth={3} />
                My Contests
              </h1>
              <span className="bg-[#111111] text-[#f0ede8] px-3 py-1 text-sm font-bold uppercase tracking-widest border-[2px] border-[#111111]">
                {tournaments.length} FRAMES
              </span>
            </div>
            {/* Loading State */}
            {loading && <EditorzzzLoader />}
            {/* Brutalist Empty State */}
            {!loading && tournaments.length === 0 && (
              <div className="p-10 border-[3px] border-[#111111] bg-[#fff] text-center flex flex-col items-center">
                <FolderX size={48} strokeWidth={2} className="mb-4 text-[#111111]" />
                
                <h3 className="font-['Space_Grotesk',_sans-serif] text-2xl font-black uppercase text-[#111111] mb-2">
                  ZERO ENTRIES FOUND
                </h3>
                
                <p className="text-[#555555] font-bold uppercase text-sm mb-8 tracking-wide">
                  You haven't joined any tournaments yet. Get on the real road.
                </p>
                <button
                  onClick={() => router.push("/contests")}
                  className="px-8 py-4 bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none flex items-center gap-2"
                >
                  PARTICIPATE NOW <ExternalLink size={18} strokeWidth={3} />
                </button>
              </div>
            )}
            {/* Tournament List */}
            {!loading && tournaments.length > 0 && (
              <div className="space-y-6">
                {tournaments.map((item) => {
                  const t = Array.isArray(item.tournament)
                    ? item.tournament[0]
                    : item.tournament || item;
                  if (!t) return null;
                  // TIME CHECK LOGIC ADDED HERE
                  const isEnded = new Date(t.end_time).getTime() < Date.now();
                  return (
                    <div
                      key={t._id}
                      className="flex flex-col md:flex-row bg-[#fff] border-[3px] border-[#111111]"
                    >
                      <div className="md:w-64 border-b-[3px] md:border-b-0 md:border-r-[3px] border-[#111111] bg-[#111111] shrink-0">
                        <img
                          src={t.banner}
                          alt={t.title}
                          className="w-full h-48 md:h-full object-cover opacity-90"
                        />
                      </div>
                      {/* Content Body */}
                      <div className="p-6 flex flex-col flex-1">
                        <div>
                          <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase text-[#111111] mb-3">
                            {t.title}
                          </h3>
                          
                          {/* Dynamic Status Badge */}
                          <div className={`inline-flex items-center gap-2 border-[2px] border-[#111111] px-3 py-1 text-xs font-bold uppercase tracking-widest ${isEnded ? 'bg-[#f0ede8] text-[#555555]' : 'bg-[#fafac8] text-[#111111]'}`}>
                            <Calendar size={14} strokeWidth={3} />
                            {isEnded ? "ENDED" : "ACTIVE UNTIL"} {new Date(t.end_time).toLocaleDateString()}
                          </div>
                        </div>
                        {/* Brutalist Button */}
                        <div className="mt-6 md:mt-auto flex md:justify-end">
                          <button
                            onClick={() => router.push(`/contest/${t._id}`)}
                            className="w-full md:w-auto px-6 py-3 bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none flex items-center justify-center gap-2"
                          >
                            VIEW DETAILS <ExternalLink size={18} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}