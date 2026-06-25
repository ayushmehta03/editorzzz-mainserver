"use client";
import { useState, useEffect } from "react";

/* ─── TYPES ────────────────────────────────────────────────────────────────── */

type PainItem = { num: string; tag: string; body: string };
type StepItem = { n: string; t: string; d: string };

type PainQuadSlide = {
  id: string;
  type: "pain-quad";
  eyebrow: string;
  heading: string;
  pains: PainItem[];
  closing?: string;
};

type StepsSlide = {
  id: string;
  type: "steps";
  eyebrow: string;
  heading: string;
  steps: StepItem[];
};

type CTASlide = {
  id: string;
  type: "cta-creator" | "cta-hirer";
  eyebrow: string;
  heading: string[];
  body: string;
  cta: string;
  ghost?: string;
};

type Slide = PainQuadSlide | StepsSlide | CTASlide;
type POV = "creator" | "hirer" | null;


const CREATOR_SLIDES: Slide[] = [
  {
    id: "c1",
    type: "pain-quad",
    eyebrow: "The system you were handed",
    heading: "FOUR WAYS IT WAS NEVER BUILT FOR YOU",
    pains: [
      { num: "01", tag: "Misaligned Compensation",    body: "Projects frequently demand professional-level results while offering budgets that fail to reflect the actual scope, complexity, or time commitment involved." },
      { num: "02", tag: "Payment Uncertainty",        body: "Even after successful delivery, freelancers can face delayed responses, stalled approvals, or complete loss of communication from clients." },
      { num: "03", tag: "Limited Visibility",         body: "New freelancers often spend significant time building profiles and submitting proposals before gaining meaningful access to opportunities." },
      { num: "04", tag: "High Competition, Upfront Costs", body: "Many platforms require paid bidding systems, placing freelancers in crowded marketplaces where visibility is often tied to spending rather than merit." },
    ],
    closing: "Every project on Editorzzz is reviewed. If a dispute or concern arises, we step in — so you're never left dealing with it alone.",
  },
  {
    id: "c2",
    type: "steps",
    eyebrow: "How Editorzzz works",
    heading: "YOUR ROAD. FOUR STEPS.",
    steps: [
      { n: "01", t: "Build Your Signal",    d: "Your profile. Your reel. Your rates. No paying to apply. No race to the bottom." },
      { n: "02", t: "Enter Frames",         d: "Real brief tournaments from verified clients. Your editing speaks for itself." },
      { n: "03", t: "Earn Frequency",       d: "A reputation score built on actual performance — not fake reviews or padding." },
      { n: "04", t: "Get Found on Radar",   d: "Clients discover you. Your Frequency does the outreach. You just edit." },
    ],
  },
  {
    id: "c3",
    type: "cta-creator",
    eyebrow: "The road starts here",
    heading: ["THE ROAD", "YOU NEVER HAD."],
    body: "Finally a platform built for editors — not against them.",
    cta: "CREATE ACCOUNT →",

  },
];

const HIRER_SLIDES: Slide[] = [
  {
    id: "h1",
    type: "pain-quad",
    eyebrow: "The problem with every other platform",
    heading: "FOUR WAYS HIRING FAILS YOU",
    pains: [
      { num: "01", tag: "The Fake Reel",  body: "Their portfolio is impressive. Their actual delivery is nothing like it. You only find out after two weeks and a deadline you can't recover." },
      { num: "02", tag: "The Miss",       body: "They said they understood the brief. The final cut missed in every direction. Back to square one with no time left." },
      { num: "03", tag: "The Vanish",     body: "Mid-project. Mid-edit. Gone. No refund process that works. A hard deadline and zero options." },
      { num: "04", tag: "The Gamble",     body: "Hundreds of unverified profiles. No way to know who is real, reliable, or capable of executing under pressure." },
    ],
  },
  {
    id: "h2",
    type: "steps",
    eyebrow: "How hiring works",
    heading: "HIRE CONFIDENT. FOUR STEPS.",
    steps: [
      { n: "01", t: "Post Your Brief",    d: "Style, deadline, deliverables. No templates, no filler. Just tell us what you need." },
      { n: "02", t: "Browse Signals",     d: "Verified editors with real Frequency scores. Know who you're hiring before a single message." },
      { n: "03", t: "Or Run a Frame",     d: "Turn your brief into a tournament. See how editors handle your actual material before you commit." },
      { n: "04", t: "Hire Confident",     d: "Pick the editor who already proved they can do the job. No blind bets." },
    ],
  },
  {
    id: "h3",
    type: "cta-hirer",
    eyebrow: "Find the right fit",
    heading: ["FIND EDITORS", "WHO DELIVER."],
    body: "Verified talent. Real performance data. No guesswork.",
    cta: "BROWSE RADAR →",
  },
];

/* ─── GLOBAL STYLES ─────────────────────────────────────────────────────────── */
const G = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Space+Grotesk:wght@400;700;900&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body,#__next{height:100%;background:#111}

/* DECK SHELL */
.ez-deck{height:100vh;display:flex;flex-direction:column;background:#f0ede8;overflow:hidden}

/* ART & GRAPHICS */
.bg-grid-light {
  background-image: linear-gradient(rgba(17,17,17,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.06) 1px, transparent 1px);
  background-size: 32px 32px;
}
.bg-grid-dark {
  background-image: linear-gradient(rgba(240,237,232,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(240,237,232,0.04) 1px, transparent 1px);
  background-size: 32px 32px;
}
.ez-cross { position: absolute; width: 15px; height: 15px; pointer-events: none; z-index: 10; }
.ez-cross::before, .ez-cross::after { content: ''; position: absolute; background: #111; }
.ez-cross::before { top: 7px; left: 0; width: 15px; height: 1px; }
.ez-cross::after { top: 0; left: 7px; width: 1px; height: 15px; }
.ez-cross.dark::before, .ez-cross.dark::after { background: #555; }
.ez-cross.tl { top: 24px; left: 24px; }
.ez-cross.tr { top: 24px; right: 24px; }
.ez-cross.bl { bottom: 24px; left: 24px; }
.ez-cross.br { bottom: 24px; right: 24px; }

.ez-art-barcode {
  width: 100px; height: 12px;
  background: repeating-linear-gradient(90deg, #111 0, #111 2px, transparent 2px, transparent 6px, #111 6px, #111 12px, transparent 12px, transparent 16px);
  margin-bottom: 24px; opacity: 0.3;
}
.ez-art-barcode.dark {
  background: repeating-linear-gradient(90deg, #fafac8 0, #fafac8 2px, transparent 2px, transparent 6px, #fafac8 6px, #fafac8 12px, transparent 12px, transparent 16px);
  opacity: 0.6;
}

/* TOP BAR */
.ez-bar{
  display:flex;align-items:center;justify-content:space-between;
  padding:0 40px;height:56px;flex-shrink:0;
  background:#f0ede8;border-bottom:3px solid #111;
  position:relative; z-index: 20;
}
.ez-bar-logo{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:17px;letter-spacing:-0.02em;color:#111;
}
.ez-bar-right{display:flex;align-items:center;gap:12px}
.ez-bar-path{
  font-family:'Space Mono',monospace;font-size:9px;
  text-transform:uppercase;letter-spacing:0.18em;color:#888;
}
.ez-badge{
  font-family:'Space Mono',monospace;font-size:9px;
  text-transform:uppercase;letter-spacing:0.14em;
  padding:5px 12px;border:2px solid #111;
}
.ez-badge--c{background:#fafac8;color:#111}
.ez-badge--h{background:#111;color:#f0ede8}

/* PROGRESS */
.ez-prog{height:3px;background:#ddd;flex-shrink:0; position:relative; z-index: 20;}
.ez-prog-fill{height:100%;background:#111;transition:width 0.4s cubic-bezier(.4,0,.2,1)}

/* SLIDE AREA */
.ez-stage{flex:1;position:relative;overflow:hidden}
.ez-slide{
  position:absolute;inset:0;
  padding:40px 48px 32px;
  overflow-y:auto; overflow-x:hidden;
  display:flex;flex-direction:column;
}

/* WHO ARE WE */
.ez-who{background:#111;color:#f0ede8}
.ez-who-bg-art {
  position:absolute; top:-10%; right:-5%;
  font-family:'Space Grotesk',sans-serif; font-size:35vw; font-weight:900;
  color:#181818; line-height:0.8; z-index:0; pointer-events:none; user-select:none;
}
.ez-who-content { position: relative; z-index: 1; display:flex; flex-direction:column; height: 100%; }
.ez-who-tag{
  font-family:'Space Mono',monospace;font-size:9px;
  letter-spacing:0.22em;text-transform:uppercase;
  color:#666;margin-bottom:24px;
  display:flex;align-items:center;gap:12px;
}
.ez-who-tag::before{content:'//';color:#fafac8;}
.ez-who-headline{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:clamp(40px,6.5vw,82px);text-transform:uppercase;
  line-height:.9;letter-spacing:-0.04em;margin-bottom:36px;
}
.ez-who-headline .yl{color:#fafac8; position:relative; display:inline-block;}
.ez-who-headline .yl::after {
  content: ''; position: absolute; bottom: 8px; left: 0; width: 100%; height: 8px; background: #fafac8; z-index: -1; opacity: 0.2;
}
.ez-who-body{
  font-family:'Space Mono',monospace;font-size:12.5px;
  line-height:2;color:#888;max-width:580px;margin-bottom:12px;
}
.ez-who-body .hi{color:#ddd}
.ez-who-punch{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:clamp(15px,2vw,20px);text-transform:uppercase;
  letter-spacing:-0.01em;color:#f0ede8;
  border-left:4px solid #fafac8;padding-left:16px;
  margin:28px 0 36px;line-height:1.4;
  background: rgba(250, 250, 200, 0.05); padding: 16px; border-right: 1px solid #222;
}

/* UPDATED BRANCH BUTTONS */
.ez-branch-lbl{
  font-family:'Space Mono',monospace;font-size:10px;
  letter-spacing:0.2em;text-transform:uppercase;color:#888;margin-bottom:16px;
}
.ez-branch{
  display:grid;grid-template-columns:1fr 1fr;gap:20px;position:relative;
}
.ez-branch-btn{
  padding:28px 32px;
  font-family:'Space Grotesk',sans-serif;
  text-transform:uppercase;
  border:3px solid transparent;cursor:pointer;border-radius:0;
  transition:all .2s cubic-bezier(.4,0,.2,1);text-align:left;
  display:flex;flex-direction:column;justify-content:center;
}
.ez-branch-btn-title {
  font-size:clamp(18px, 2vw, 24px);font-weight:900;letter-spacing:-0.02em;margin-bottom:8px;
  display:flex;justify-content:space-between;align-items:center;width:100%;
  transition:color .2s;
}
.ez-branch-btn-title::after {
  content:'→';font-family:'Space Mono',monospace;font-weight:400;font-size:24px;
  transition:transform .2s cubic-bezier(.4,0,.2,1), color .2s;
}
.ez-branch-sub{
  display:block;font-family:'Space Mono',monospace;font-size:11.5px;
  font-weight:400;text-transform:none;letter-spacing:0;line-height:1.6;
}

/* Editor Button (Creator) */
.ez-branch-btn--c{
  background:#fafac8;color:#111;border-color:#111;
  box-shadow:0px 0px 0px rgba(17,17,17,0);
}
.ez-branch-btn--c .ez-branch-sub{color:#444}
.ez-branch-btn--c:hover{
  transform:translate(-4px, -4px);
  box-shadow:8px 8px 0px #111;
}
.ez-branch-btn--c:hover .ez-branch-btn-title::after {transform:translateX(6px);}
.ez-branch-btn--c:active{transform:translate(0, 0);box-shadow:0px 0px 0px #111;}

/* Hirer Button */
.ez-branch-btn--h{
  background:#111;color:#f0ede8;border-color:#444;
}
.ez-branch-btn--h .ez-branch-sub{color:#888}
.ez-branch-btn--h:hover{
  border-color:#fafac8;transform:translate(-4px, -4px);
  box-shadow:8px 8px 0px rgba(250,250,200,0.15);
}
.ez-branch-btn--h:hover .ez-branch-btn-title{color:#fafac8;}
.ez-branch-btn--h:hover .ez-branch-btn-title::after {transform:translateX(6px);color:#fafac8;}
.ez-branch-btn--h:active{transform:translate(0, 0);box-shadow:0px 0px 0px transparent;}

/* QUAD CLOSING */
.ez-quad-closing{
  margin-top:20px;
  font-family:'Space Mono',monospace;font-size:11px;
  line-height:1.8;color:#555;
  border-left:3px solid #111;padding-left:16px;
  display:flex;align-items:flex-start;gap:0;
  background: rgba(17,17,17,0.03); padding: 12px 16px; border-right: 1px solid #ddd;
}
.ez-quad-closing-dot{
  display:inline-block;width:6px;height:6px;
  background:#111;flex-shrink:0;margin-top:5px;margin-right:12px;
}

/* PAIN QUAD */
.ez-quad-slide{background:#f0ede8}
.ez-slide-tag{
  font-family:'Space Mono',monospace;font-size:9px;
  letter-spacing:0.22em;text-transform:uppercase;color:#999;
  display:flex;align-items:center;gap:12px;margin-bottom:16px;
}
.ez-slide-tag::before{content:'///';color:#111;}
.ez-slide-heading{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:clamp(18px,2.4vw,28px);text-transform:uppercase;
  letter-spacing:-0.02em;color:#111;
  padding-bottom:16px;border-bottom:3px solid #111;margin-bottom:0;
}
.ez-quad{
  display:grid;grid-template-columns:1fr 1fr;
  flex:1;border:3px solid #111;margin-top:24px;
  background: #f0ede8;
}
.ez-quad-cell{
  padding:28px 26px;border-right:3px solid #111;border-bottom:3px solid #111;
  display:flex;flex-direction:column; position:relative; overflow:hidden; z-index:1;
  background: rgba(255,255,255,0.5);
}
.ez-quad-cell:nth-child(2n){border-right:none}
.ez-quad-cell:nth-last-child(-n+2){border-bottom:none}
.ez-cell-num{
  position:absolute; bottom:-15px; right:-5px;
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:110px;letter-spacing:-0.05em; line-height: 1;
  color:transparent; -webkit-text-stroke: 2px rgba(17,17,17,0.08);
  z-index:-1; pointer-events:none; user-select:none;
}
.ez-cell-tag{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:20px;letter-spacing:-0.02em;color:#111;
  margin-bottom:12px;line-height:1; display:inline-block;
  background:#fafac8; padding: 4px 8px; border: 1px solid #111; align-self: flex-start;
}
.ez-cell-body{
  font-family:'Space Mono',monospace;font-size:11.5px;
  line-height:1.8;color:#555;
}

/* STEPS */
.ez-steps-slide{background:#111;color:#f0ede8}
.ez-steps-slide .ez-slide-tag{color:#666}
.ez-steps-slide .ez-slide-tag::before{color:#fafac8;}
.ez-steps-slide .ez-slide-heading{color:#f0ede8;border-color:#333}
.ez-steps-grid{
  display:grid;grid-template-columns:repeat(4,1fr);
  flex:1;border:3px solid #333;margin-top:24px; background:#111;
}
.ez-step-cell{
  padding:32px 22px;border-right:3px solid #333;
  display:flex;flex-direction:column; position:relative; overflow:hidden; z-index:1;
}
.ez-step-cell:last-child{border-right:none}
.ez-step-num{
  position:absolute; top:-10px; left:-5px;
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:130px;line-height:1;
  color:transparent; -webkit-text-stroke: 2px rgba(255,255,255,0.05);
  z-index:-1; pointer-events:none; user-select:none;
}
.ez-step-title{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:14px;text-transform:uppercase;letter-spacing:0.08em;
  color:#fafac8;margin-bottom:12px; margin-top: auto;
  border-bottom: 1px dashed #444; padding-bottom: 8px;
}
.ez-step-desc{
  font-family:'Space Mono',monospace;font-size:11px;
  line-height:1.8;color:#aaa;
}

/* CTA */
.ez-cta-slide{
  background:#f0ede8;
  justify-content:center;align-items:center;text-align:center;
}
.ez-cta-kicker{
  font-family:'Space Mono',monospace;font-size:9px;
  letter-spacing:0.22em;text-transform:uppercase;color:#888;margin-bottom:28px;
  display: flex; align-items: center; justify-content: center; gap: 10px;
}
.ez-cta-kicker::before, .ez-cta-kicker::after { content: '×'; color: #111; }
.ez-cta-headline{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:clamp(44px,7vw,88px);text-transform:uppercase;
  line-height:.9;letter-spacing:-0.04em;margin-bottom:28px;
  position:relative; z-index:2;
}
.ez-cta-headline .ez-block{
  display:inline-block;background:#111;color:#f0ede8;
  padding:4px 16px;margin-bottom:6px; box-shadow: 6px 6px 0px rgba(17,17,17,0.2);
}
.ez-cta-body{
  font-family:'Space Mono',monospace;font-size:13px;
  line-height:1.8;color:#555;max-width:360px;
  margin:0 auto 40px;font-style:italic; position:relative; z-index:2;
}
.ez-cta-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:32px; position:relative; z-index:2;}
.ez-cta-p{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:12px;letter-spacing:0.14em;text-transform:uppercase;
  background:#fafac8;color:#111;border:3px solid #111;
  padding:16px 36px;cursor:pointer;border-radius:0;
  transition:background .1s,color .1s,transform .08s; box-shadow: 4px 4px 0px #111;
}
.ez-cta-p:hover{background:#111;color:#fafac8;}
.ez-cta-p:active{transform:translate(4px,4px); box-shadow: 0px 0px 0px #111;}
.ez-cta-g{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:12px;letter-spacing:0.14em;text-transform:uppercase;
  background:#f0ede8;color:#111;border:3px solid #111;
  padding:16px 36px;cursor:pointer;border-radius:0;
  transition:background .1s,color .1s,transform .08s; box-shadow: 4px 4px 0px #111;
}
.ez-cta-g:hover{background:#ddd;color:#111}
.ez-cta-g:active{transform:translate(4px,4px); box-shadow: 0px 0px 0px #111;}
.ez-restart{
  font-family:'Space Mono',monospace;font-size:9px;
  letter-spacing:0.14em;text-transform:uppercase;color:#888;
  cursor:pointer;background:none;border:none;
  text-decoration:underline;text-underline-offset:4px;
  position:relative; z-index:2;
}
.ez-restart:hover{color:#111}

/* MANIFESTO MARQUEE on CTA */
.ez-manifesto{
  position:absolute;bottom:0;left:0;right:0;
  background:#111;border-top:3px solid #111;
  padding:14px 0;
  display:flex; align-items:center;
  overflow:hidden; z-index: 10;
}
.ez-manifesto-track {
  display: inline-flex; align-items: center; white-space: nowrap;
  animation: ez-marquee 20s linear infinite;
}
.ez-manifesto-track:hover { animation-play-state: paused; }
@keyframes ez-marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.ez-manifesto-item{
  font-family:'Space Mono',monospace;font-size:9px;
  text-transform:uppercase;letter-spacing:0.14em;
  color:#fafac8; display:inline-flex;align-items:center;gap:24px; padding-right:24px;
}
.ez-manifesto-item::after{content:'+++'; color:#444; flex-shrink:0;}

/* BOTTOM NAV */
.ez-nav{
  display:flex;align-items:center;justify-content:space-between;
  padding:0 40px;height:60px;flex-shrink:0;
  background:#f0ede8;border-top:3px solid #111;
  position:relative; z-index: 20;
}
.ez-nav-left{display:flex;align-items:center;gap:8px}
.ez-dot{width:9px;height:9px;border:2px solid #111;cursor:pointer;transition:background .15s,border-color .15s}
.ez-dot--on{background:#111}
.ez-dot--done{background:#bbb;border-color:#bbb}
.ez-nav-btns{display:flex}
.ez-nbtn{
  font-family:'Space Grotesk',sans-serif;font-weight:900;
  font-size:11px;letter-spacing:0.12em;text-transform:uppercase;
  border:3px solid #111;padding:12px 24px;
  cursor:pointer;border-radius:0;
  transition:background .1s,color .1s,transform .08s;
}
.ez-nbtn--p{background:#f0ede8;color:#111;border-right:none}
.ez-nbtn--p:hover:not(:disabled){background:#111;color:#f0ede8}
.ez-nbtn--n{background:#111;color:#f0ede8}
.ez-nbtn--n:hover:not(:disabled){background:#f0ede8;color:#111}
.ez-nbtn:active:not(:disabled){transform:translate(2px,2px)}
.ez-nbtn:disabled{opacity:0.2;cursor:not-allowed}

/* SLIDE TRANSITION */
.ez-fade-in{animation:fadeUp 0.35s cubic-bezier(.4,0,.2,1) both}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}

@media(max-width:640px){
  .ez-slide{padding:28px 24px 24px}
  .ez-bar,.ez-nav{padding:0 24px}
  .ez-quad{grid-template-columns:1fr}
  .ez-quad-cell{border-right:none!important;border-bottom:3px solid #111!important}
  .ez-quad-cell:last-child{border-bottom:none!important}
  .ez-steps-grid{grid-template-columns:1fr 1fr}
  .ez-step-cell:nth-child(2n){border-right:none}
  .ez-step-cell{border-bottom:3px solid #333}
  .ez-step-cell:nth-last-child(-n+2){border-bottom:none}
  .ez-who-headline{font-size:clamp(36px,10vw,60px)}
  .ez-cta-headline{font-size:clamp(36px,10vw,60px)}
  .ez-branch{grid-template-columns:1fr; gap:16px;}
  .ez-branch-btn{padding:24px;}
  .ez-branch-btn--c, .ez-branch-btn--h { border-right: 3px solid; border-bottom: 3px solid; }
}
`;

/* ─── SLIDES ────────────────────────────────────────────────────────────────── */

function SlideWhoAreWe({ onBranch }: { onBranch: (p: "creator" | "hirer") => void }) {
  return (
    <div className="ez-slide ez-who bg-grid-dark">
      <div className="ez-who-bg-art">Z Z<br/>Z.</div>
      <div className="ez-who-content ez-fade-in">
        <div className="ez-who-tag">Editorzzz — Who We Are</div>
        <h1 className="ez-who-headline">
          THE ROAD<br /><span className="yl">WE NEVER HAD.</span>
        </h1>
        <p className="ez-who-body">
          Want to be an engineer? The path is hard — but it{" "}
          <span className="hi">exists.</span> Crack the exams. Get into college. Four years. Placement season. Career begins.{" "}
          <span className="hi">Every step is mapped. Every milestone is known.</span>
        </p>
        <p className="ez-who-body">
          Want to be a video editor? There's no roadmap. No entrance exam that unlocks a seat. No placement waiting at the end. Just:{" "}
          <span className="hi">watch tutorials, build a reel, post online, hope someone replies.</span>
        </p>
        <p className="ez-who-body">
          We followed every piece of advice. Freelancing sites. Creative communities. Job boards. We applied everywhere. We waited months. We got scammed. We got ghosted. We got offered rates that were an insult to the craft.
        </p>
        <div className="ez-who-punch">
          There was no clear path.<br />Just darkness and hustle with no direction.
        </div>
        <p className="ez-who-body" style={{ color: "#f0ede8" }}>
          So we built the platform we never had. That's Editorzzz.
        </p>
        <div style={{ marginTop: "auto", paddingTop: "32px" }}>
          <div className="ez-branch-lbl">Select your path</div>
          <div className="ez-branch">
            <button className="ez-branch-btn ez-branch-btn--c" onClick={() => onBranch("creator")}>
              <span className="ez-branch-btn-title">I'm An Editor</span>
              <span className="ez-branch-sub">See how the platform works for creators</span>
            </button>
            <button className="ez-branch-btn ez-branch-btn--h" onClick={() => onBranch("hirer")}>
              <span className="ez-branch-btn-title">I Need An Editor</span>
              <span className="ez-branch-sub">See how hiring works on the platform</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SlidePainQuad({ slide }: { slide: PainQuadSlide }) {
  return (
    <div className="ez-slide ez-quad-slide bg-grid-light ez-fade-in">
      <div className="ez-cross ez-cross-tl tl" />
      <div className="ez-cross ez-cross-tr tr" />
      <div className="ez-art-barcode" />
      
      <div className="ez-slide-tag">{slide.eyebrow}</div>
      <div className="ez-slide-heading">{slide.heading}</div>
      <div className="ez-quad">
        {slide.pains.map(p => (
          <div className="ez-quad-cell" key={p.num}>
            <div className="ez-cell-num">{p.num}</div>
            <div className="ez-cell-tag">{p.tag}</div>
            <div className="ez-cell-body">{p.body}</div>
          </div>
        ))}
      </div>
      {slide.closing && (
        <div className="ez-quad-closing">
          <span className="ez-quad-closing-dot" />
          {slide.closing}
        </div>
      )}
    </div>
  );
}

function SlideSteps({ slide }: { slide: StepsSlide }) {
  return (
    <div className="ez-slide ez-steps-slide bg-grid-dark ez-fade-in">
      <div className="ez-cross dark tl" />
      <div className="ez-cross dark tr" />
      <div className="ez-art-barcode dark" />

      <div className="ez-slide-tag">{slide.eyebrow}</div>
      <div className="ez-slide-heading">{slide.heading}</div>
      <div className="ez-steps-grid">
        {slide.steps.map(s => (
          <div className="ez-step-cell" key={s.n}>
            <div className="ez-step-num">{s.n}</div>
            <div className="ez-step-title">{s.t}</div>
            <div className="ez-step-desc">{s.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SlideCTA({ slide, onRestart }: { slide: CTASlide; onRestart: () => void }) {
  const manifestoItems = [
    "Zero bid fees", "Verified clients only", "Fair pricing enforced", 
    "Tournament-based vetting", "No scammers", "Your talent. Your price."
  ];
  
  // Duplicate array for seamless infinite marquee scrolling
  const marqueeContent = [...manifestoItems, ...manifestoItems, ...manifestoItems];

  return (
    <div className="ez-slide ez-cta-slide bg-grid-light ez-fade-in" style={{ paddingBottom: "80px" }}>
      <div className="ez-cross tl" />
      <div className="ez-cross tr" />
      <div className="ez-cross bl" />
      <div className="ez-cross br" />

      <div className="ez-cta-kicker">{slide.eyebrow}</div>
      <h2 className="ez-cta-headline">
        {slide.heading.map((l: string, i: number) => <span key={i} className="ez-block">{l}</span>)}
      </h2>
      <p className="ez-cta-body">{slide.body}</p>
      <div className="ez-cta-btns">
        <button
          className="ez-cta-p"
          onClick={() => {
            window.location.href = slide.type === "cta-creator" ? "/register" : "/radar";
          }}
        >
          {slide.cta}
        </button>
      </div>
      <button className="ez-restart" onClick={onRestart}>← Start over</button>
      
      <div className="ez-manifesto">
        <div className="ez-manifesto-track">
          {marqueeContent.map((t, idx) => (
            <div className="ez-manifesto-item" key={idx}>{t}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── DECK ──────────────────────────────────────────────────────────────────── */

export default function SlideDeck() {
  const [pov, setPov] = useState<POV>(null);
  const [idx, setIdx] = useState(0);
  const [key, setKey] = useState(0);

  const slides: Slide[] = pov === "creator" ? CREATOR_SLIDES : pov === "hirer" ? HIRER_SLIDES : [];
  const total = slides.length;
  const slide: Slide | null = slides[idx] ?? null;

  function onBranch(p: "creator" | "hirer") { setPov(p); setIdx(0); setKey(k => k + 1); }
  function onRestart() { setPov(null); setIdx(0); }
  function prev() { if (idx > 0) { setIdx(i => i - 1); setKey(k => k + 1); } }
  function next() { if (idx < total - 1) { setIdx(i => i + 1); setKey(k => k + 1); } }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function renderSlide(s: Slide | null) {
    if (!s) return null;
    switch (s.type) {
      case "pain-quad": return <SlidePainQuad key={key} slide={s} />;
      case "steps": return <SlideSteps key={key} slide={s} />;
      case "cta-creator":
      case "cta-hirer": return <SlideCTA key={key} slide={s} onRestart={onRestart} />;
      default: return null;
    }
  }

  return (
    <>
      <style>{G}</style>
      <div className="ez-deck">

        {/* TOP BAR */}
        <div className="ez-bar">
          <div className="ez-bar-logo">EDITORZZZ</div>
          <div className="ez-bar-right">
            {pov && <span className="ez-bar-path">{pov === "creator" ? "For Editors" : "For Clients"}</span>}
            {pov && <div className={`ez-badge ez-badge--${pov === "creator" ? "c" : "h"}`}>
              {pov === "creator" ? "EDITOR PATH" : "HIRER PATH"}
            </div>}
          </div>
        </div>

        {/* PROGRESS */}
        {pov && (
          <div className="ez-prog">
            <div className="ez-prog-fill" style={{ width: `${((idx + 1) / total) * 100}%` }} />
          </div>
        )}

        {/* STAGE */}
        <div className="ez-stage">
          {!pov
            ? <SlideWhoAreWe onBranch={onBranch} />
            : renderSlide(slide)
          }
        </div>

        {/* NAV */}
        {pov && (
          <div className="ez-nav">
            <div className="ez-nav-left">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`ez-dot${i === idx ? " ez-dot--on" : i < idx ? " ez-dot--done" : ""}`}
                  onClick={() => { setIdx(i); setKey(k => k + 1); }}
                />
              ))}
            </div>
            <div className="ez-nav-btns">
              <button className="ez-nbtn ez-nbtn--p" disabled={idx === 0} onClick={prev}>← PREV</button>
              <button className="ez-nbtn ez-nbtn--n" disabled={idx === total - 1} onClick={next}>NEXT →</button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}