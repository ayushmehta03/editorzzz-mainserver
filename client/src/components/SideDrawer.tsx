"use client";

import {
  Home,
  Trophy,
  Layers,
  X,
  LogOut,
  HelpCircle,
  Radar,
  Send,
  MessageSquare,
  LogIn,
  Info,
  Gamepad2, // Added Gamepad2 icon for the game link
  type LucideIcon,
} from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { getMe } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";

interface Props {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { name: "Home", href: "/home", icon: Home },
  { name: "Contests", href: "/contests", icon: Trophy },
  { name: "My Contests", href: "/my-contests", icon: Layers },
  { name: "Radar", href: "/radar", icon: Radar },
  { name: "Game", href: "/game", icon: Gamepad2 }, // Added Game route
];

export default function AppDrawer({ open, onClose }: Props) {
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Fetch User
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await getMe();
        setUser(res.user || res);
      } catch {}
    }
    fetchUser();
  }, []);

  // Lock background scroll when drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    }
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 cursor-pointer bg-[#111111]/70 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-[100dvh] w-72 flex-col
          border-r-2 border-[#111111] bg-[#f0ede8] text-[#111111]
          transition-transform duration-200 ease-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Header - Shrinks to fit */}
        <div className="shrink-0 px-5 pb-4 pt-5">
          <div className="flex items-center justify-between">
            <Link href="/home" onClick={onClose} className="group">
              <p className="font-['Space_Grotesk',_sans-serif] text-2xl font-black uppercase leading-none tracking-normal">
                Editorzzz
              </p>
            </Link>

            <button
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[7px] bg-[#111111] text-[#f0ede8] hover:bg-[#fafac8] hover:text-[#111111] lg:hidden"
              aria-label="Close menu"
            >
              <X size={19} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* Scrollable Nav Area */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 pb-4">
          <section>
            <SectionLabel>Navigate</SectionLabel>
            <div className="rounded-[10px] bg-[#fffdf8] p-1 ring-1 ring-[#111111]">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={`
                      flex items-center gap-3 rounded-[8px] px-3 py-3
                      font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em]
                      transition-colors
                      ${
                        active
                          ? "bg-[#111111] text-[#f0ede8]"
                          : "text-[#111111] hover:bg-[#fafac8]"
                      }
                    `}
                  >
                    <Icon size={19} strokeWidth={2.75} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          {user && (
            <section>
              <SectionLabel>Portfolio</SectionLabel>
              <Link
                href="/profile"
                onClick={onClose}
                className={`
                  flex items-center gap-3 rounded-[10px] bg-[#fffdf8] p-3 ring-1 ring-[#111111]
                  transition-colors hover:bg-[#fafac8]
                  ${pathname === "/profile" ? "bg-[#111111] text-[#f0ede8] hover:bg-[#111111]" : ""}
                `}
              >
                <img
                  src={
                    user.profile_image ||
                    `https://ui-avatars.com/api/?name=${user.name}&background=111111&color=f0ede8&rounded=false&bold=true`
                  }
                  className="h-10 w-10 shrink-0 rounded-[7px] object-cover ring-1 ring-current"
                  alt="profile"
                />
                <span className="min-w-0">
                  <span className="block truncate font-['Space_Grotesk',_sans-serif] text-sm font-black uppercase tracking-normal">
                    {user.name || "Portfolio"}
                  </span>
                  <span className="mt-0.5 block truncate font-['Space_Mono',_monospace] text-[10px] font-bold uppercase tracking-[0.12em] opacity-70">
                    @{user.username || "profile"}
                  </span>
                </span>
              </Link>
            </section>
          )}

          <section>
            <SectionLabel>System</SectionLabel>
            <div className="space-y-1">
              <SystemLink href="/aboutus" active={pathname === "/aboutus"} onClose={onClose} icon={Info}>
                About Us
              </SystemLink>

              <SystemLink href="/faq" active={pathname === "/faq"} onClose={onClose} icon={HelpCircle}>
                FAQ
              </SystemLink>

              <ExternalLink href="https://t.me/Graphic_Designing_Contests" onClose={onClose} icon={Send}>
                Community
              </ExternalLink>

              <a
                href="https://discord.gg/dXyQ8nHfV"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em] text-[#555555] transition-colors hover:bg-[#fffdf8] hover:text-[#111111]"
              >
                <FaDiscord size={18} />
                <span>Discord</span>
              </a>

              <ExternalLink href="https://wa.me/+919693666397?text=Hi" onClose={onClose} icon={MessageSquare}>
                Contact Us
              </ExternalLink>
            </div>
          </section>
        </nav>

        {/* Pinned Bottom Area */}
        <div className="shrink-0 border-t-2 border-[#111111] bg-[#f0ede8] p-4">
          {user ? (
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-3 rounded-[9px] bg-[#111111] p-3 font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em] text-[#f0ede8] transition-colors hover:bg-[#fafac8] hover:text-[#111111]"
            >
              <LogOut size={18} strokeWidth={2.75} />
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-3 rounded-[9px] bg-[#111111] p-3 text-center font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em] text-[#f0ede8] transition-colors hover:bg-[#fafac8] hover:text-[#111111]"
            >
              <LogIn size={18} strokeWidth={2.75} />
              Login
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 px-1 font-['Space_Mono',_monospace] text-[10px] font-bold uppercase tracking-[0.14em] text-[#555555]">
      {children}
    </p>
  );
}

function SystemLink({
  href,
  active,
  onClose,
  icon: Icon,
  children,
}: {
  href: string;
  active: boolean;
  onClose: () => void;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClose}
      className={`
        flex items-center gap-3 rounded-[8px] px-3 py-2.5
        font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em]
        transition-colors
        ${active ? "bg-[#111111] text-[#f0ede8]" : "text-[#555555] hover:bg-[#fffdf8] hover:text-[#111111]"}
      `}
    >
      <Icon size={18} strokeWidth={2.75} />
      <span>{children}</span>
    </Link>
  );
}

function ExternalLink({
  href,
  onClose,
  icon: Icon,
  children,
}: {
  href: string;
  onClose: () => void;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClose}
      className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 font-['Space_Mono',_monospace] text-sm font-bold uppercase tracking-[0.08em] text-[#555555] transition-colors hover:bg-[#fffdf8] hover:text-[#111111]"
    >
      <Icon size={18} strokeWidth={2.75} />
      <span>{children}</span>
    </a>
  );
}