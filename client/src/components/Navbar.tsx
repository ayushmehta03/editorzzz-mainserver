"use client";

import { Menu } from "lucide-react";

interface Props {
  onMenuClick: () => void;
  user: any;
}

export default function TopNavbar({ onMenuClick, user }: Props) {
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-[#f0ede8] border-b-[3px] border-[#111111] text-[#111111]">
      {/* lg:hidden completely removes this from the DOM on laptop/desktop screens */}
      <div className="flex items-center justify-between h-16 px-5">
        
        {/* Brutalist Menu Button */}
        <button
          onClick={onMenuClick}
          className="p-2 border-[2px] border-[#111111] bg-[#f0ede8] text-[#111111] hover:bg-[#111111] hover:text-[#f0ede8] active:translate-x-[2px] active:translate-y-[2px] transition-none"
        >
          <Menu size={20} strokeWidth={3} />
        </button>

        {/* Brand */}
        <h1 className="text-xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em]">
          Editorzzz
        </h1>

        {/* Brutalist Square Profile */}
        <div className="h-10 w-10 border-[2px] border-[#111111] bg-[#111111]">
          <img
            src={
              user?.profile_image ||
              `https://ui-avatars.com/api/?name=${user?.name || "U"}&background=111111&color=f0ede8&rounded=false&bold=true`
            }
            alt="Profile"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
