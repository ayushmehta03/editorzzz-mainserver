"use client";

import { Home, Trophy, Layers, X, LogOut, HelpCircle, Radar, Send, MessageSquare, LogIn } from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getMe } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AppDrawer({ open, onClose }: Props) {
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await getMe();
        setUser(res.user || res);
      } catch {}
    }
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const navItems = [
    { name: "Home", href: "/home", icon: Home },
    { name: "Contests", href: "/contests", icon: Trophy },
    { name: "My Contests", href: "/my-contests", icon: Layers },
    { name: "Radar", href: "/radar", icon: Radar },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#111111]/80 z-40 lg:hidden cursor-pointer"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-72 flex flex-col
          bg-[#f0ede8] border-r-[3px] border-[#111111] text-[#111111]
          transition-transform duration-200 ease-linear
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b-[3px] border-[#111111] bg-[#111111] text-[#f0ede8]">
          <h2 className="font-['Space_Grotesk',_sans-serif] font-black text-xl uppercase tracking-[0.08em]">
            Editorzzz
          </h2>
          <button
            onClick={onClose}
            className="lg:hidden p-1 border-[2px] border-[#f0ede8] bg-[#111111] hover:bg-[#f0ede8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        {/* Navigation Content */}
        <nav className="flex-1 p-5 space-y-8 overflow-y-auto">

          {/* CORE BLOCK */}
          <div>
            <span className="block mb-4 text-[10px] font-['Space_Mono',_monospace] font-bold uppercase tracking-[0.1em] text-[#555555]">
              Core
            </span>
            <div className="space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={`
                      group flex items-center gap-3 p-3 border-[2px] border-[#111111] transition-none
                      font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm
                      active:translate-x-[2px] active:translate-y-[2px]
                      ${
                        active
                          ? "bg-[#111111] text-[#f0ede8]"
                          : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"
                      }
                    `}
                  >
                    <Icon size={20} strokeWidth={3} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* IDENTITY BLOCK */}
          {user && (
            <div className="pt-6 border-t-[3px] border-[#111111]">
              <span className="block mb-4 text-[10px] font-['Space_Mono',_monospace] font-bold uppercase tracking-[0.1em] text-[#555555]">
                Identity
              </span>
              <Link
                href="/profile"
                onClick={onClose}
                className={`
                  group flex items-center gap-3 p-3 border-[2px] border-[#111111] transition-none
                  font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm
                  active:translate-x-[2px] active:translate-y-[2px]
                  ${
                    pathname === "/profile"
                      ? "bg-[#111111] text-[#f0ede8]"
                      : "bg-[#f0ede8] text-[#111111] hover:bg-[#fafac8]"
                  }
                `}
              >
                <img
                  src={
                    user.profile_image ||
                    `https://ui-avatars.com/api/?name=${user.name}&background=111111&color=f0ede8&rounded=false&bold=true`
                  }
                  className={`h-8 w-8 object-cover border-[2px] ${
                    pathname === "/profile" ? "border-[#f0ede8]" : "border-[#111111]"
                  }`}
                  alt="profile"
                />
                <span>Portfolio</span>
              </Link>
            </div>
          )}

          {/* SYSTEM BLOCK */}
          <div className="pt-6 border-t-[3px] border-[#111111]">
            <span className="block mb-4 text-[10px] font-['Space_Mono',_monospace] font-bold uppercase tracking-[0.1em] text-[#555555]">
              System
            </span>
            <div className="flex flex-col gap-2">
              <Link
                href="/faq"
                onClick={onClose}
                className={`
                  group flex items-center gap-3 py-2 transition-none w-fit
                  font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm
                  ${
                    pathname === "/faq"
                      ? "text-[#111111] pl-3 border-l-[3px] border-[#111111] -ml-[3px]"
                      : "text-[#555555] hover:text-[#111111] hover:translate-x-[4px]"
                  }
                `}
              >
                <HelpCircle size={18} strokeWidth={3} />
                <span className={`border-b-[2px] ${pathname === "/faq" ? "border-[#111111]" : "border-transparent group-hover:border-[#111111]"}`}>
                  FAQ
                </span>
              </Link>

              {/* Telegram */}
              <a
                href="https://t.me/Graphic_Designing_Contests"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="group flex items-center gap-3 py-2 transition-none w-fit font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm text-[#555555] hover:text-[#111111] hover:translate-x-[4px]"
              >
                <Send size={18} strokeWidth={3} />
                <span className="border-b-[2px] border-transparent group-hover:border-[#111111]">
                  Community
                </span>
              </a>

              {/* Discord */}
              <a
                href="https://discord.gg/dXyQ8nHfV"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="group flex items-center gap-3 py-2 transition-none w-fit font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm text-[#555555] hover:text-[#111111] hover:translate-x-[4px]"
              >
                <FaDiscord size={18} />
                <span className="border-b-[2px] border-transparent group-hover:border-[#111111]">
                  Discord
                </span>
              </a>

              {/* Contact Us */}
              <a
                href="https://wa.me/+919693666397?text=Hi"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="group flex items-center gap-3 py-2 transition-none w-fit font-['Space_Mono',_monospace] font-bold uppercase tracking-widest text-sm text-[#555555] hover:text-[#111111] hover:translate-x-[4px]"
              >
                <MessageSquare size={18} strokeWidth={3} />
                <span className="border-b-[2px] border-transparent group-hover:border-[#111111]">
                  Contact Us
                </span>
              </a>
            </div>
          </div>
        </nav>

<div className="p-5 border-t-[3px] border-[#111111] bg-[#f0ede8]">
  {user ? (
    <button
      onClick={handleLogout}
      className="w-full flex items-center justify-center gap-3 p-3 border-[2px] border-[#111111] bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace] font-bold uppercase tracking-[0.08em] text-sm hover:bg-[#111111] hover:text-[#f0ede8] active:translate-x-[2px] active:translate-y-[2px] transition-none"
    >
      <LogOut size={18} strokeWidth={3} />
      Logout
    </button>
  ) : (
    <Link
      href="/login"
      onClick={onClose}
      className="w-full flex items-center justify-center gap-3 p-3 border-[2px] border-[#111111] bg-[#111111] text-[#f0ede8] font-['Space_Mono',_monospace] font-bold uppercase tracking-[0.08em] text-sm hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none text-center"
    >
      <LogIn size={18} strokeWidth={3} />
      Login
    </Link>
  )}
</div>
      </aside>
    </>
  );
}