"use client";

import { Menu, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  onMenuClick: () => void;
  user: any;
}

export default function TopNavbar({ onMenuClick, user }: Props) {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="lg:hidden sticky top-0 z-30 border-b-[3px] border-[#111111] text-[#111111]"
      style={{
        background:
          "linear-gradient(rgba(17,17,17,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.04) 1px, transparent 1px), #f0ede8",
        backgroundSize: "18px 18px",
        boxShadow: "0 4px 14px rgba(17,17,17,0.06)",
      }}
    >
      {/* lg:hidden completely removes this from the DOM on laptop/desktop screens */}
      <div className="flex items-center justify-between h-16 px-5">
        {/* Brutalist Menu Button */}
        <motion.button
          onClick={onMenuClick}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
          className="p-2 border-[2px] border-[#111111] bg-[#fffdf8] text-[#111111] hover:bg-[#111111] hover:text-[#f0ede8] active:translate-x-[2px] active:translate-y-[2px]"
          style={{ boxShadow: "2px 2px 0 rgba(17,17,17,0.16)" }}
          aria-label="Open menu"
        >
          <Menu size={20} strokeWidth={3} />
        </motion.button>

        {/* Brand — links out to editorzzz.com/home */}
        <motion.a
          href="https://editorzzz.com/home"
          className="group flex items-center gap-1.5 select-none"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 20 }}
          aria-label="Go to Editorzzz home"
        >
          <motion.span
            className="hidden xs:inline-flex text-[#b8860b]"
            animate={{ rotate: [0, -12, 12, -8, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
            style={{ display: "inline-flex" }}
          >
            <Sparkles size={14} strokeWidth={2.5} />
          </motion.span>

          <span className="relative">
            <h1 className="text-xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em] leading-none">
              Editorzzz
            </h1>
            <span
              className="absolute left-0 -bottom-1 h-[2.5px] bg-[#b8860b] w-0 transition-all duration-300 ease-out group-hover:w-full"
            />
          </span>
        </motion.a>

        {/* Brutalist Square Profile */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 320, damping: 20 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="h-10 w-10 border-[2px] border-[#111111] bg-[#111111] overflow-hidden"
          style={{ boxShadow: "2px 2px 0 rgba(17,17,17,0.16)" }}
        >
          <img
            src={
              user?.profile_image ||
              `https://ui-avatars.com/api/?name=${user?.name || "U"}&background=111111&color=f0ede8&rounded=false&bold=true`
            }
            alt="Profile"
            className="h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </motion.header>
  );
}