"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import TopNavbar from "@/components/Navbar";
import AppDrawer from "@/components/SideDrawer";
import { getMe } from "@/lib/api";
import { useEffect } from "react";

interface FAQItem {
  question: string;
  answer: string;
  tags?: string[];
}

interface FAQCategory {
  label: string;
  items: FAQItem[];
}

const categories: FAQCategory[] = [
  {
    label: "// Getting Started",
    items: [
      {
        question: "What even is Editorzzz?",
        answer:
          "Editorzzz is the platform we wished existed when we were freelancing. Verified clients. No bidding wars. No ₹200 gig offers. You show up with skill, we make sure you get paid for it.",
        tags: ["Zero Scammers", "Fair Pay"],
      },
      {
        question: "Is it free to join?",
        answer:
          "Yes. No tokens to buy. No pay-to-play to get started. Create your Signal (profile), get verified, and you're on the road.",
        tags: ["No Hidden Fees"],
      },
      {
        question: "Who can sign up?",
        answer:
          "Video editors, graphic designers, motion artists — anyone in the creator craft who's done with the Fiverr grind. If you're skilled and serious, this is for you. Clients must be verified before they can post anything on Radar.",
      },
    ],
  },
  {
    label: "// Signal — Your Profile",
    items: [
      {
        question: "What is a Signal?",
        answer:
          "Your Signal is your public profile — your portfolio, your skills, your identity on Editorzzz. It's how clients find you on Radar and how your Frequency score is displayed. A strong Signal means you get seen. A weak one means you don't.",
        tags: ["Signal = Profile"],
      },
      {
        question: "What goes into building a strong Signal?",
        answer:
          "Your past work. Your Frequency score earned through Frames. Verified completed projects. The more you engage and win, the louder your Signal.",
        tags: ["Frequency = Score"],
      },
    ],
  },
  {
    label: "// Frames — Contests",
    items: [
      {
        question: "What are Frames?",
        answer:
          "Frames are skill-based contests where you submit your best edit, design, or animation around a given brief. Win a Frame and you earn real cash rewards — plus your Frequency score goes up, making your Signal more visible on Radar.",
        tags: ["Frames = Contests", "Real Rewards"],
      },
      {
        question: "How are Frame winners decided?",
        answer:
          "Each Frame has a defined brief and judging criteria. Winners are evaluated on craft, not on who has the most followers or the flashiest pitch. The work speaks.",
      },
      {
        question: "When is the first Frame dropping?",
        answer:
          'Soon. Sign up and you\'ll be the first to know. No vague "coming soon" forever — we\'re building and we\'ll announce it the moment it\'s ready.',
        tags: ["Tournament Coming Soon"],
      },
    ],
  },
  {
    label: "// Radar — Hiring Platform",
    items: [
      {
        question: "What is Radar?",
        answer:
          "Radar is where verified clients post real work. Not ₹200 gigs. Not exposure. Actual paid projects matched to editors based on their Signal and Frequency. If you're on Radar, a client already wants to find someone like you.",
        tags: ["Radar = Hiring", "Zero Scammers"],
      },
      {
        question: "How do clients get verified for Radar?",
        answer:
          "We verify every client before they can post on Radar. No anonymous requests. No fake budgets. If a client on Radar reached out, they're real and they have actual work to give.",
      },
      {
        question: "Can I set my own rate on Radar?",
        answer:
          "Yes. Your talent, your price. Editorzzz enforces a fair pricing floor — no client can offer below what your craft is worth. The race to the bottom stops here.",
        tags: ["Your Talent. Your Price."],
      },
    ],
  },
  {
    label: "// Frequency — Your Score",
    items: [
      {
        question: "What is Frequency?",
        answer:
          "Frequency is your score on Editorzzz. It goes up when you win Frames, complete verified work on Radar, and build your Signal. Higher Frequency means more visibility — better clients find you first.",
        tags: ["Frequency = Score"],
      },
      {
        question: "Can my Frequency go down?",
        answer:
          "Inactivity and poor client feedback can affect your Frequency. The score reflects real, consistent craft — not just one good month. Show up, do good work, and your signal stays strong.",
      },
    ],
  },
];

function FAQItem({ item }: { item: FAQItem }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b-[2px] border-[#111111] last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className={`w-full text-left px-6 py-[18px] flex justify-between items-center gap-4 font-['Space_Mono',monospace] font-bold text-[13px] uppercase tracking-[0.05em] leading-snug transition-none active:translate-x-[2px] active:translate-y-[2px] ${
          open
            ? "bg-[#111111] text-[#f0ede8]"
            : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"
        }`}
      >
        <span>{item.question}</span>
        <ChevronDown
          size={18}
          strokeWidth={3}
          className={`flex-shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="px-6 py-5 border-t-[2px] border-[#111111] bg-white">
          <p className="font-['Space_Mono',monospace] text-[12px] text-[#111111] leading-[1.8]">
            {item.answer}
          </p>
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-[#111111] text-[#f0ede8] text-[9px] font-bold font-['Space_Mono',monospace] uppercase tracking-[0.12em] px-2 py-1"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function FAQPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const me = await getMe();
        setUser(me.user || me);
      } catch {}
    }
    fetchUser();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',monospace]">
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex flex-1 flex-col lg:ml-72">
        <TopNavbar onMenuClick={() => setDrawerOpen(true)} user={user} />

        <main className="flex-1 px-6 lg:px-10 py-8 max-w-[860px] mx-auto w-full">

          {/* Page Header */}
          <div className="border-b-[3px] border-[#111111] pb-6 mb-0">
            <p className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.15em] text-[#555555] mb-2">
              Got Questions?
            </p>
            <h1 className="font-['Space_Grotesk',sans-serif] font-black text-[clamp(24px,5vw,36px)] uppercase tracking-[0.04em] leading-[1.1] text-[#111111]">
              Know the{" "}
              <span className="bg-[#111111] text-[#f0ede8] px-2">Road</span>
            </h1>
            <p className="font-['Space_Mono',monospace] text-[12px] text-[#555555] mt-3 leading-relaxed">
              No fluff. No corporate answers. Just the truth about how Editorzzz works.
            </p>
          </div>

          {/* FAQ Block */}
          <div className="border-[3px] border-[#111111] border-t-0">
            {categories.map((category, ci) => (
              <div
                key={ci}
                className={ci < categories.length - 1 ? "border-b-[3px] border-[#111111]" : ""}
              >
                <div className="bg-[#111111] text-[#f0ede8] font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.12em] px-6 py-2">
                  {category.label}
                </div>
                {category.items.map((item, ii) => (
                  <FAQItem key={ii} item={item} />
                ))}
              </div>
            ))}
          </div>

          {/* Footer CTA */}
          <div className="border-[3px] border-[#111111] border-t-0 px-6 py-6 flex items-center justify-between flex-wrap gap-4 bg-[#f0ede8]">
            <p className="font-['Space_Mono',monospace] text-[11px] text-[#555555] uppercase tracking-[0.06em]">
              Still lost? We're real people. Ask us.
            </p>
            <a
              href="mailto:hello@editorzzz.com"
              className="bg-[#111111] text-[#f0ede8] border-[2px] border-[#111111] px-5 py-[10px] font-['Space_Grotesk',sans-serif] font-black text-[12px] uppercase tracking-[0.08em] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none"
            >
              Contact Us →
            </a>
          </div>

        </main>
      </div>
    </div>
  );
}