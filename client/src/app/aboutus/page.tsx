"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Radar, Trophy, Users } from "lucide-react";

const creatorProblems = [
  {
    num: "01",
    title: "Misaligned Compensation",
    body: "Projects often demand professional-level output while offering budgets that ignore scope, complexity, and time.",
  },
  {
    num: "02",
    title: "Payment Uncertainty",
    body: "Even after delivery, freelancers can face delayed approvals, stalled replies, or clients disappearing entirely.",
  },
  {
    num: "03",
    title: "Limited Visibility",
    body: "New editors spend months building profiles and sending proposals before getting meaningful opportunities.",
  },
  {
    num: "04",
    title: "Paid Competition",
    body: "Many platforms tie visibility to bidding, making freelancers pay just to stand in a crowded room.",
  },
];

const hirerProblems = [
  {
    num: "01",
    title: "The Fake Reel",
    body: "A portfolio looks strong, but the delivery does not match it. You find out when the deadline is already burning.",
  },
  {
    num: "02",
    title: "The Miss",
    body: "The editor says they understood the brief. The final cut misses the style, timing, and direction.",
  },
  {
    num: "03",
    title: "The Vanish",
    body: "Mid-project, mid-edit, gone. No clean refund process, no backup, no time left.",
  },
  {
    num: "04",
    title: "The Gamble",
    body: "Hundreds of profiles, very little proof. Hiring becomes guesswork instead of judgment.",
  },
];

const steps = [
  {
    icon: Users,
    title: "Build Your Signal",
    body: "Editors build real profiles with work, rates, and performance. No paying to apply. No race to the bottom.",
  },
  {
    icon: Trophy,
    title: "Enter Frames",
    body: "Clients can run brief-based tournaments so editors are judged on actual execution, not empty claims.",
  },
  {
    icon: CheckCircle2,
    title: "Earn Frequency",
    body: "Frequency is reputation built from performance. It rewards editors who consistently deliver.",
  },
  {
    icon: Radar,
    title: "Get Found on Radar",
    body: "Clients discover editors through signals that matter, so hiring becomes clearer and faster.",
  },
];

const values = [
  "Zero bid fees",
  "Verified clients",
  "Fair pricing",
  "Performance-based reputation",
  "Dispute support",
  "No blind hiring",
];

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

.about-root {
  min-height: 100vh;
  background: #f0ede8;
  color: #111111;
  font-family: 'Space Mono', monospace;
}

.about-shell {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 64px;
}

.about-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 56px;
}

.about-logo {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 22px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0;
}

.about-nav {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: 2px solid #111111;
  border-radius: 9px;
  background: #111111;
  color: #f0ede8;
  padding: 11px 15px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-decoration: none;
}

.about-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
  gap: 40px;
  align-items: end;
  margin-bottom: 72px;
}

.about-kicker,
.about-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: #555555;
}

.about-title {
  margin-top: 14px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(44px, 8vw, 94px);
  font-weight: 900;
  line-height: 0.9;
  text-transform: uppercase;
  letter-spacing: 0;
}

.about-title span {
  color: #111111;
  background: #fafac8;
  padding: 0 10px;
}

.about-lede {
  max-width: 660px;
  margin-top: 28px;
  font-size: 14px;
  line-height: 1.9;
  color: #333333;
}

.about-card {
  border: 2px solid #111111;
  border-radius: 12px;
  background: #fffdf8;
  padding: 24px;
}

.about-card.dark {
  background: #111111;
  color: #f0ede8;
}

.about-card.dark .about-label,
.about-card.dark p {
  color: #b7b3ac;
}

.about-punch {
  margin-top: 18px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 26px;
  font-weight: 900;
  line-height: 1.05;
  text-transform: uppercase;
}

.about-section {
  margin-top: 56px;
}

.about-section-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.about-section h2 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(28px, 4vw, 44px);
  font-weight: 900;
  line-height: 1;
  text-transform: uppercase;
}

.about-section-copy {
  max-width: 560px;
  margin-top: 12px;
  color: #555555;
  font-size: 13px;
  line-height: 1.8;
}

.about-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.about-problem {
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  background: #fffdf8;
  padding: 20px;
  border: 1px solid rgba(17,17,17,0.35);
}

.about-num {
  position: absolute;
  right: 12px;
  bottom: -16px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 84px;
  font-weight: 900;
  line-height: 1;
  color: rgba(17,17,17,0.06);
}

.about-problem h3,
.about-step h3 {
  position: relative;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 18px;
  font-weight: 900;
  text-transform: uppercase;
  line-height: 1.05;
}

.about-problem p,
.about-step p {
  position: relative;
  margin-top: 10px;
  color: #555555;
  font-size: 12px;
  line-height: 1.8;
}

.about-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.about-step {
  border-radius: 10px;
  background: #111111;
  color: #f0ede8;
  padding: 18px;
}

.about-step p {
  color: #b7b3ac;
}

.about-step-icon {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #fafac8;
  color: #111111;
  margin-bottom: 28px;
}

.about-values {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.about-value {
  border-radius: 999px;
  background: #fffdf8;
  border: 1px solid #111111;
  padding: 9px 13px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.about-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.about-cta {
  margin-top: 64px;
  border-radius: 14px;
  background: #111111;
  color: #f0ede8;
  padding: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.about-cta h2 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(28px, 4vw, 48px);
  font-weight: 900;
  line-height: 0.95;
  text-transform: uppercase;
}

.about-cta p {
  margin-top: 12px;
  color: #b7b3ac;
  font-size: 13px;
  line-height: 1.8;
}

.about-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.about-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: 9px;
  background: #fafac8;
  color: #111111;
  padding: 13px 16px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-decoration: none;
}

.about-action.secondary {
  background: #f0ede8;
}

@media (max-width: 860px) {
  .about-hero,
  .about-split,
  .about-cta {
    grid-template-columns: 1fr;
  }

  .about-hero,
  .about-cta {
    display: block;
  }

  .about-card.dark {
    margin-top: 24px;
  }

  .about-grid,
  .about-steps {
    grid-template-columns: 1fr;
  }

  .about-section-head {
    display: block;
  }

  .about-actions {
    margin-top: 24px;
  }
}
`;

export default function AboutUsPage() {
  return (
    <>
      <style>{STYLE}</style>
      <main className="about-root">
        <div className="about-shell">
          <header className="about-top">
            <div className="about-logo">Editorzzz</div>
            <Link className="about-nav" href="/home">
              Enter platform <ArrowRight size={15} strokeWidth={3} />
            </Link>
          </header>

          <section className="about-hero">
            <div>
              <div className="about-kicker">About Editorzzz</div>
              <h1 className="about-title">
                The road <br />
                <span>we never had.</span>
              </h1>
              <p className="about-lede">
                Editorzzz exists because video editors were handed advice, not a path. Build a reel.
                Post online. Apply everywhere. Wait. Hope. Get ghosted. Get underpaid. Start again.
                We built the platform we wished existed when we were trying to break in.
              </p>
            </div>

            <div className="about-card dark">
              <div className="about-label">Why we started</div>
              <div className="about-punch">
                Talent should not need luck, bid fees, or fake visibility to be found.
              </div>
              <p className="about-lede">
                Every editor deserves a clearer way to prove skill. Every client deserves a safer way
                to find people who can actually deliver.
              </p>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-head">
              <div>
                <div className="about-kicker">For editors</div>
                <h2>The system was not built for you.</h2>
              </div>
              <p className="about-section-copy">
                The old freelance route asks editors to absorb the risk: low budgets, unclear clients,
                weak discovery, and platforms where paying to compete can matter more than skill.
              </p>
            </div>
            <div className="about-grid">
              {creatorProblems.map((item) => (
                <ProblemCard key={item.num} item={item} />
              ))}
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-head">
              <div>
                <div className="about-kicker">For hirers</div>
                <h2>Hiring should not feel like a gamble.</h2>
              </div>
              <p className="about-section-copy">
                Clients also lose time and money when portfolios are misleading, briefs are misunderstood,
                or editors vanish when the pressure is real.
              </p>
            </div>
            <div className="about-grid">
              {hirerProblems.map((item) => (
                <ProblemCard key={item.num} item={item} />
              ))}
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-head">
              <div>
                <div className="about-kicker">How Editorzzz works</div>
                <h2>Proof over promises.</h2>
              </div>
              <p className="about-section-copy">
                Editorzzz connects editors and clients through real work, verified signals, brief-based
                contests, and reputation that is earned through performance.
              </p>
            </div>
            <div className="about-steps">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div className="about-step" key={step.title}>
                    <div className="about-step-icon">
                      <Icon size={18} strokeWidth={3} />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="about-section about-split">
            <div className="about-card">
              <div className="about-label">Our promise to editors</div>
              <div className="about-punch">Your work should create your visibility.</div>
              <p className="about-lede">
                No paid bidding to get noticed. No fake review game. No race to the bottom. Build your
                signal, earn Frequency, and let clients find you through proof.
              </p>
            </div>
            <div className="about-card">
              <div className="about-label">Our promise to clients</div>
              <div className="about-punch">You should know who can deliver before you hire.</div>
              <p className="about-lede">
                Use Radar, browse real signals, or run a Frame to see editors work against your actual
                brief before committing.
              </p>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-head">
              <div>
                <div className="about-kicker">What we stand for</div>
                <h2>A fairer creative market.</h2>
              </div>
            </div>
            <div className="about-values">
              {values.map((value) => (
                <span className="about-value" key={value}>
                  {value}
                </span>
              ))}
            </div>
          </section>

          <section className="about-cta">
            <div>
              <h2>Built for editors. Useful for serious clients.</h2>
              <p>
                Editorzzz is not another profile directory. It is a system for proving skill, discovering
                talent, and reducing the chaos around creative hiring.
              </p>
            </div>
            <div className="about-actions">
              <Link className="about-action" href="/register">
                Create account <ArrowRight size={15} strokeWidth={3} />
              </Link>
              <Link className="about-action secondary" href="/radar">
                Browse Radar <Radar size={15} strokeWidth={3} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function ProblemCard({
  item,
}: {
  item: { num: string; title: string; body: string };
}) {
  return (
    <article className="about-problem">
      <div className="about-num">{item.num}</div>
      <h3>{item.title}</h3>
      <p>{item.body}</p>
    </article>
  );
}
