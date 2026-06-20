"use client";

import { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ResetPassword } from "@/lib/api";
import { toast, Toaster } from "sonner";
import { Lock, Eye, EyeOff, ArrowLeft, ShieldCheck } from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const identifier = searchParams.get("identifier") || "";

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalOtp = otp.join("");

    if (finalOtp.length !== 4) {
      toast.error("ENTER COMPLETE 4-DIGIT OTP");
      return;
    }

    if (password.length < 6) {
      toast.error("PASSWORD MUST BE 6+ CHARS");
      return;
    }

    try {
      setLoading(true);

      const res = await ResetPassword({
        identifier,
        otp: finalOtp,
        new_password: password,
      });

      toast.success(res.message?.toUpperCase() || "PASSWORD RESET SUCCESSFUL");

      setTimeout(() => {
        router.push("/login");
      }, 1500);

    } catch (err: any) {
      toast.error(err?.message?.toUpperCase() || "SOMETHING WENT WRONG");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#f0ede8] border-[3px] border-[#111111] p-8 md:p-10 z-10">
      
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-8 border-b-[3px] border-[#111111] pb-8">
        <div className="w-16 h-16 bg-[#111111] text-[#f0ede8] border-[2px] border-[#111111] flex items-center justify-center mb-6">
          <ShieldCheck size={32} strokeWidth={3} />
        </div>
        <h1 className="text-3xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight text-[#111111] leading-none mb-3">
          New Password
        </h1>
        <p className="font-['Space_Mono',_monospace] text-[10px] font-bold uppercase tracking-widest text-[#555555]">
          Secure your account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* OTP Inputs */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#111111] mb-2">
            4-Digit Verification Code
          </label>
          <div className="grid grid-cols-4 gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputsRef.current[index] = el; }}
                value={digit}
                onChange={(e) => handleOtpChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                maxLength={1}
                inputMode="numeric"
                className="w-full aspect-square text-center text-xl font-black bg-[#fff] border-[3px] border-[#111111] focus:bg-[#fafac8] outline-none transition-none"
              />
            ))}
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#111111] mb-2">
            New Password
          </label>
          <div className="relative flex items-center border-[3px] border-[#111111] bg-[#fff] focus-within:bg-[#fafac8]">
            <div className="pl-4 flex items-center justify-center text-[#111111]">
              <Lock size={18} strokeWidth={3} />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full py-4 px-4 bg-transparent outline-none font-['Space_Mono',_monospace] text-sm font-bold text-[#111111] placeholder:text-[#555555]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="pr-4 text-[#111111] hover:opacity-50 transition-none"
            >
              {showPassword ? <EyeOff size={18} strokeWidth={3} /> : <Eye size={18} strokeWidth={3} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-4 py-4 bg-[#111111] text-[#f0ede8] font-['Space_Grotesk',_sans-serif] font-black text-sm uppercase tracking-widest border-[3px] border-[#111111] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {loading ? "UPDATING..." : "RESET PASSWORD"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  const router = useRouter();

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
          <span className="text-[11px] font-bold uppercase tracking-widest">Back</span>
        </button>

        <div className="text-2xl font-black font-['Space_Grotesk',_sans-serif] uppercase tracking-tighter">
          Editorzzz
        </div>
        <div className="w-[84px]" /> {/* Spacer for centering */}
      </nav>

      {/* Main Content Area */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={
          <div className="font-black uppercase tracking-widest text-[#111111] animate-pulse">
            LOADING...
          </div>
        }>
          <ResetPasswordForm />
        </Suspense>
      </main>

      {/* Brutalist Footer */}
      <footer className="text-center py-6 border-t-[3px] border-[#111111] text-[10px] font-bold tracking-[0.2em] text-[#555555] uppercase bg-[#111111] text-[#f0ede8]">
        EDITORZZZ • SECURE AUTHENTICATION • 2026
      </footer>
    </div>
  );
}