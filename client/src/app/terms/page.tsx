"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace] flex flex-col">
      
      {/* Brutalist Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b-[3px] border-[#111111] bg-[#f0ede8] px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#111111] border-[2px] border-[#111111] flex items-center justify-center text-[#f0ede8]">
            <Trophy strokeWidth={3} size={20} />
          </div>
          <h1 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tighter">
            Editorzzz
          </h1>
        </Link>
      </header>

      <main className="flex-1 max-w-[860px] mx-auto w-full px-6 pt-12 pb-32">
        
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "linear" }} 
          className="mb-12 border-b-[3px] border-[#111111] pb-8"
        >
          <h2 className="text-4xl md:text-5xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight mb-4">
            Terms of Service
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="bg-[#111111] text-[#f0ede8] px-3 py-1 text-xs font-bold uppercase tracking-widest border-[2px] border-[#111111] inline-block w-max">
              Legal Agreement
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#555555]">
              Last Updated: February 2026
            </span>
          </div>
        </motion.div>

        {/* Content Body */}
        <div className="space-y-8">

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              1. Acceptance of Terms
            </h3>
            <p className="font-bold text-sm leading-relaxed tracking-wide">
              By accessing or using the Editorzzz platform, you agree to be bound by these Terms of Service.
            </p>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              2. User Accounts
            </h3>
            <ul className="list-disc marker:text-[#111111] ml-6 font-bold text-sm space-y-3 tracking-wide">
              <li>You must provide accurate and complete information.</li>
              <li>You are responsible for protecting your password.</li>
              <li>You must comply with applicable Indian laws.</li>
            </ul>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              3. Tournaments & Challenges
            </h3>
            <p className="font-bold text-sm leading-relaxed tracking-wide">
              Participation in editing tournaments is subject to event-specific rules.
            </p>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              4. Submissions & Intellectual Property
            </h3>
            <p className="font-bold text-sm leading-relaxed tracking-wide">
              You retain ownership of your content. By submitting, you grant Editorzzz a non-exclusive license to host and display it within the platform.
            </p>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              5. User Conduct
            </h3>
            <ul className="list-disc marker:text-[#111111] ml-6 font-bold text-sm space-y-3 tracking-wide">
              <li>NO HARASSMENT OR HATE SPEECH.</li>
              <li>NO MALICIOUS CODE UPLOADS.</li>
              <li>NO IMPERSONATION.</li>
            </ul>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              6. Limitation of Liability
            </h3>
            <div className="bg-[#fafac8] p-4 border-[3px] border-[#111111] font-black uppercase tracking-widest text-sm leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED UNDER THE LAWS OF INDIA, EDITORZZZ SHALL NOT BE LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES.
            </div>
          </section>

          <section className="bg-[#fff] border-[3px] border-[#111111] p-6 md:p-8">
            <h3 className="text-2xl font-['Space_Grotesk',_sans-serif] font-black uppercase mb-4 border-b-[3px] border-[#111111] pb-2">
              7. Governing Law
            </h3>
            <p className="font-bold text-sm leading-relaxed tracking-wide">
              These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the jurisdiction of courts in India.
            </p>
          </section>
        </div>

        {/* Brutalist Contact Footer */}
        <div className="mt-16 p-8 bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] text-center">
          <h3 className="font-['Space_Grotesk',_sans-serif] text-2xl font-black uppercase mb-2">
            HAVE QUESTIONS?
          </h3>
          <p className="text-sm font-bold uppercase tracking-widest text-[#888888] mb-6">
            OUR LEGAL TEAM IS HERE TO HELP.
          </p>
          <a
            href="mailto:legal@editorzzz.com"
            className="inline-block bg-[#fafac8] text-[#111111] border-[3px] border-[#fafac8] px-6 py-3 font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-widest hover:bg-[#111111] hover:text-[#fafac8] transition-none active:translate-x-[2px] active:translate-y-[2px]"
          >
            LEGAL@EDITORZZZ.COM
          </a>
        </div>

      </main>
    </div>
  );
}