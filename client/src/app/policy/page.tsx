"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";

export default function PrivacyPolicy() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scrolled = (scrollTop / docHeight) * 100;
      setProgress(scrolled);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');
      `}</style>

      <div className="bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace] min-h-screen flex flex-col">
        
        {/* Brutalist Header */}
        <header className="sticky top-0 z-50 bg-[#f0ede8] border-b-[3px] border-[#111111]">
          <div className="max-w-[860px] mx-auto px-6 py-4 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-[#111111] border-[2px] border-[#111111] flex items-center justify-center text-[#f0ede8] group-hover:bg-[#f0ede8] group-hover:text-[#111111] transition-none">
                <Trophy size={20} strokeWidth={3} />
              </div>
              <span className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em]">
                Editorzzz
              </span>
            </Link>
          </div>

          {/* Brutalist Progress Bar */}
          <div className="w-full h-2 bg-[#f0ede8] border-t-[3px] border-[#111111]">
            <div
              className="h-full bg-[#111111]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </header>

        <main className="max-w-[860px] mx-auto px-6 py-12 lg:py-20 w-full flex-1">
          
          {/* Hero */}
          <section className="mb-16 border-b-[3px] border-[#111111] pb-10">
            <div className="inline-flex items-center bg-[#111111] text-[#f0ede8] text-[10px] font-bold uppercase tracking-[0.1em] px-3 py-2 border-[2px] border-[#111111] mb-6">
              LEGAL DOCUMENT
            </div>

            <h1 className="text-4xl md:text-6xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight mb-4">
              Privacy Policy
            </h1>

            <p className="text-[#555555] font-bold uppercase tracking-widest text-sm">
              LAST UPDATED: FEBRUARY 2026
            </p>
          </section>

          {/* 1. Introduction */}
          <section className="space-y-6 mb-16">
            <h2 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide">
              1. Introduction
            </h2>
            <div className="space-y-4 font-bold text-sm md:text-base leading-relaxed">
              <p>
                Welcome to Editorzzz. We are committed to protecting your privacy
                in accordance with applicable Indian data protection laws,
                including the Digital Personal Data Protection Act, 2023 (DPDP Act).
              </p>
              <p>
                By using our platform, you agree to the collection and use of
                information in accordance with this Privacy Policy.
              </p>
            </div>
          </section>

          {/* 2. Information We Collect (Grid Gap Trick) */}
          <section className="space-y-6 mb-16">
            <h2 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide">
              2. Information We Collect
            </h2>

            <div className="grid md:grid-cols-2 gap-[3px] bg-[#111111] border-[3px] border-[#111111]">
              <div className="p-6 md:p-8 bg-[#fff]">
                <h3 className="font-['Space_Grotesk',_sans-serif] text-xl font-black uppercase mb-4">
                  Personal Info
                </h3>
                <ul className="text-sm font-bold space-y-3 uppercase tracking-wider text-[#555555]">
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> FULL NAME</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> EMAIL ADDRESS</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> PHONE NUMBER</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> PAYMENT DETAILS</li>
                </ul>
              </div>

              <div className="p-6 md:p-8 bg-[#fff]">
                <h3 className="font-['Space_Grotesk',_sans-serif] text-xl font-black uppercase mb-4">
                  Usage Info
                </h3>
                <ul className="text-sm font-bold space-y-3 uppercase tracking-wider text-[#555555]">
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> IP ADDRESS</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> DEVICE & BROWSER</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> INTERACTION DATA</li>
                  <li className="flex gap-2"><span className="text-[#111111]">{">"}</span> CONTEST HISTORY</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 3. How We Use Your Data */}
          <section className="space-y-6 mb-16">
            <h2 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide">
              3. How We Use Your Data
            </h2>
            <ul className="grid sm:grid-cols-2 gap-4 font-bold text-sm uppercase tracking-wide">
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">PROVIDE PLATFORM SERVICES</li>
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">IMPROVE USER EXPERIENCE</li>
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">PROCESS PAYMENTS</li>
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">ENSURE PLATFORM SECURITY</li>
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">PREVENT FRAUD & ABUSE</li>
              <li className="bg-[#fafac8] border-[2px] border-[#111111] p-3">SERVICE COMMUNICATIONS</li>
            </ul>
          </section>

          {/* 4. Data Security (Inverted Block) */}
          <section className="bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] p-8 md:p-12 mb-16">
            <h2 className="text-3xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide mb-6">
              4. Data Security
            </h2>
            <p className="font-bold text-sm md:text-base leading-relaxed mb-8 text-[#e8e4de]">
              We implement industry-standard security measures including SSL
              encryption, secure hosting infrastructure, and restricted access
              controls to protect your data.
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="bg-[#f0ede8] text-[#111111] border-[2px] border-[#f0ede8] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em]">
                SSL ENCRYPTION
              </span>
              <span className="bg-[#f0ede8] text-[#111111] border-[2px] border-[#f0ede8] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em]">
                SECURE CLOUD HOSTING
              </span>
              <span className="bg-[#f0ede8] text-[#111111] border-[2px] border-[#f0ede8] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em]">
                2FA PROTECTED
              </span>
            </div>
          </section>

          {/* 5. Your Rights */}
          <section className="space-y-6 mb-16">
            <h2 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide">
              5. Your Rights Under Indian Law
            </h2>
            <p className="font-bold text-sm md:text-base leading-relaxed">
              Under the Digital Personal Data Protection Act, 2023, you have
              rights including:
            </p>
            <ul className="space-y-3 font-bold text-sm uppercase tracking-wider text-[#555555]">
              <li className="flex gap-3"><span className="text-[#111111]">[ 1 ]</span> ACCESS YOUR PERSONAL DATA</li>
              <li className="flex gap-3"><span className="text-[#111111]">[ 2 ]</span> CORRECTION OF INACCURATE DATA</li>
              <li className="flex gap-3"><span className="text-[#111111]">[ 3 ]</span> REQUEST DELETION OF YOUR DATA</li>
              <li className="flex gap-3"><span className="text-[#111111]">[ 4 ]</span> RIGHT TO GRIEVANCE REDRESSAL</li>
            </ul>
          </section>

          {/* 6. Changes to Policy */}
          <section className="space-y-6 mb-16">
            <h2 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-wide">
              6. Changes to This Policy
            </h2>
            <p className="font-bold text-sm md:text-base leading-relaxed">
              We may update this Privacy Policy periodically. Updates will be
              posted on this page with a revised "Last Updated" date.
            </p>
          </section>

          {/* CTA Block */}
          <div className="mt-20 p-10 md:p-16 border-[3px] border-[#111111] bg-[#fafac8] text-center">
            <h3 className="text-3xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight mb-4">
              QUESTIONS?
            </h3>
            <p className="font-bold uppercase tracking-widest text-sm text-[#555555] mb-8">
              Contact our privacy team for assistance.
            </p>
            <a
              href="mailto:privacy@editorzzz.com"
              className="inline-block bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em] px-8 py-4 hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none"
            >
              EMAIL PRIVACY TEAM
            </a>
          </div>

        </main>

        {/* Brutalist Footer */}
        <footer className="bg-[#111111] border-t-[3px] border-[#111111] py-8 text-center">
          <p className="font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-[#f0ede8] text-xs">
            EDITORZZZ © 2026 | MADE FOR INDIA 🇮🇳
          </p>
        </footer>
      </div>
    </>
  );
}