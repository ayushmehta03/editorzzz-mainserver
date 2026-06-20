"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";

type Time = {
  h: string;
  m: string;
  s: string;
  expired: boolean;
};

export default function ContestTimer({ endTime }: { endTime: string | Date }) {
  const [time, setTime] = useState<Time>({
    h: "00",
    m: "00",
    s: "00",
    expired: false,
  });

  useEffect(() => {
    if (!endTime) return;

    const calc = (): Time => {
      const end = new Date(endTime).getTime();
      const now = Date.now();

      if (!end || isNaN(end)) {
        return { h: "00", m: "00", s: "00", expired: true };
      }

      const diff = end - now;

      if (diff <= 0) {
        return { h: "00", m: "00", s: "00", expired: true };
      }

      const h = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, "0");
      const m = Math.floor((diff / (1000 * 60)) % 60).toString().padStart(2, "0");
      const s = Math.floor((diff / 1000) % 60).toString().padStart(2, "0");

      return { h, m, s, expired: false };
    };

    setTime(calc());
    const i = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(i);
  }, [endTime]);

  if (time.expired) {
    return (
      <div className="px-3 py-1 text-[10px] font-black rounded-full bg-slate-500/20 backdrop-blur-md text-white border border-white/20">
        EXPIRED
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-xl border border-white/20 shadow-xl"
    >
      <div className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
      </div>

      <div className="flex items-center text-[11px] font-mono font-black text-white tracking-widest">
        <Digit value={time.h} />
        <span className="opacity-50 mx-0.5 animate-pulse">:</span>
        <Digit value={time.m} />
        <span className="opacity-50 mx-0.5 animate-pulse">:</span>
        <Digit value={time.s} />
      </div>
    </motion.div>
  );
}

const Digit = ({ value }: { value: string }) => (
  <AnimatePresence mode="popLayout">
    <motion.span
      key={value}
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -5, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {value}
    </motion.span>
  </AnimatePresence>
);