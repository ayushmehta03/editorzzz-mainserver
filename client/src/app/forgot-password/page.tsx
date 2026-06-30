"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ForgotPassword, checkPhoneCooldown } from "@/lib/api"; 
import { toast, Toaster } from "sonner";
import { ArrowLeft, User, KeyRound, ShieldCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const router = useRouter();

  const formatCooldownText = (seconds: number) => {
    if (!isBlocked || seconds < 60) {
      return `RESEND OTP IN ${seconds}S`;
    }
    const mins = Math.ceil(seconds / 60);
    return `TOO MANY ATTEMPTS. TRY IN ${mins} MINS`;
  };

  // Cooldown countdown interval
  useEffect(() => {
    if (cooldown <= 0) {
      if (isBlocked) setIsBlocked(false);
      return;
    }
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown, isBlocked]);

  // Active Check: Queries Redis cooldown states dynamically when user finishes typing
  const handleInputBlur = async () => {
    if (!identifier.trim()) return;

    try {
      // Passing identifier (username/phone) to check your Redis state store
      const res = await checkPhoneCooldown({ identifier: identifier.trim() });
      if (res && typeof res.cooldown === "number") {
        setIsBlocked(!!res.blocked);
        setCooldown(res.cooldown);
      }
    } catch {
      // Silence silent lookups if the account hasn't initiated an OTP pipeline session yet
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identifier.trim()) {
      toast.error("ENTER PHONE OR USERNAME");
      return;
    }

    if (cooldown > 0) {
      toast.error(formatCooldownText(cooldown));
      return;
    }

    try {
      setLoading(true);
      const res = await ForgotPassword({ identifier });
      toast.success(res.message?.toUpperCase() || "OTP SENT SUCCESSFULLY");
      
      setIsBlocked(false);
      if (res && typeof res.cooldown === "number") {
        setCooldown(res.cooldown);
      } else {
        setCooldown(30); 
      }

      setTimeout(() => {
        router.push(`/reset-password?identifier=${encodeURIComponent(identifier)}`);
      }, 1500);
    } catch (err: any) {
      const errorMsg = err?.response?.data?.error || err?.message || "";
      const matchSeconds = errorMsg.match(/\d+/);

      if (errorMsg.toLowerCase().includes("block") || errorMsg.toLowerCase().includes("too many")) {
        setIsBlocked(true);
      }

      if (matchSeconds) {
        const remainingSeconds = parseInt(matchSeconds[0], 10);
        setCooldown(remainingSeconds);
        toast.error(errorMsg.toUpperCase());
      } else {
        toast.error(errorMsg.toUpperCase() || "SOMETHING WENT WRONG");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace]">
      <Toaster richColors position="top-center" />

      {/* Brutalist Navbar */}
      <nav className="w-full flex justify-between items-center px-6 py-4 border-b-[3px] border-[#111111] bg-[#f0ede8] sticky top-0 z-50">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 border-[2px] border-transparent hover:border-[#111111] hover:bg-[#111111] hover:text-[#f0ede8] px-3 py-1 transition-none"
        >
          <ArrowLeft size={16} strokeWidth={3} />
          <span className="text-[11px] font-bold uppercase tracking-widest hidden sm:inline">Back</span>
        </button>

        <div className="text-2xl font-black font-['Space_Grotesk',_sans-serif] uppercase tracking-tighter">
          Editorzzz
        </div>
        
        <div className="w-[84px]" />
      </nav>

      {/* Main Content Area */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        
        <div className="w-full max-w-md bg-[#f0ede8] border-[3px] border-[#111111] p-8 md:p-10 z-10">
          
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8 border-b-[3px] border-[#111111] pb-8">
            <div className="w-16 h-16 bg-[#111111] text-[#f0ede8] border-[2px] border-[#111111] flex items-center justify-center mb-6">
              <KeyRound size={32} strokeWidth={3} />
            </div>
            <h1 className="text-3xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight text-[#111111] leading-none mb-3">
              Forgot Password
            </h1>
            <p className="font-['Space_Mono',_monospace] text-[10px] font-bold uppercase tracking-widest text-[#555555]">
              We'll send you an OTP to reset it.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Input Field */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#111111] mb-2">
                Phone number or Username
              </label>
              <div className="relative flex items-center border-[3px] border-[#111111] bg-[#fff] focus-within:bg-[#fafac8]">
                <div className="pl-4 flex items-center justify-center text-[#111111]">
                  <User size={18} strokeWidth={3} />
                </div>
                <input
                  type="text"
                  placeholder="USERNAME OR 987654...."
                  value={identifier}
                  disabled={loading}
                  onChange={(e) => setIdentifier(e.target.value)}
                  onBlur={handleInputBlur} // Linked dynamic blur handler here
                  className="w-full py-4 px-4 bg-transparent outline-none font-['Space_Mono',_monospace] text-sm font-bold text-[#111111] placeholder:text-[#555555] disabled:opacity-50"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || cooldown > 0}
              className="w-full mt-4 py-4 bg-[#111111] text-[#f0ede8] font-['Space_Grotesk',_sans-serif] font-black text-sm uppercase tracking-widest border-[3px] border-[#111111] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3"
            >
              {loading ? (
                "SENDING OTP..."
              ) : cooldown > 0 ? (
                <span>{formatCooldownText(cooldown)}</span>
              ) : (
                <>
                  <span>SEND OTP</span>
                  <ShieldCheck size={18} strokeWidth={3} />
                </>
              )}
            </button>

            {/* Footer Link */}
            <div className="pt-6 text-center border-t-[3px] border-[#111111] mt-6">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">
                REMEMBERED YOUR PASSWORD?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="text-[#111111] border-b-[2px] border-[#111111] hover:bg-[#111111] hover:text-[#f0ede8] transition-none ml-2 pb-[1px]"
                >
                  LOG IN
                </button>
              </div>
            </div>

          </form>
        </div>
      </main>

      {/* Brutalist Footer */}
      <footer className="text-center py-6 border-t-[3px] border-[#111111] text-[10px] font-bold tracking-[0.2em] text-[#555555] uppercase bg-[#111111] text-[#f0ede8]">
        EDITORZZZ • SECURE AUTHENTICATION • 2026
      </footer>
    </div>
  );
}