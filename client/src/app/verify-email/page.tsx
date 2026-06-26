// src/app/verify-email/page.tsx
"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { verifyemail, resendEmailOtp, checkEmailCooldown } from "@/lib/api"; 
import { MailCheck } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email");

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0); 
  
  // Track if the restriction tier is the 1-hour hard lock
  const [isBlocked, setIsBlocked] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Format the raw seconds cleanly for UI presentation
  const formatCooldownText = (seconds: number) => {
    if (!isBlocked || seconds < 60) {
      return `RESEND OTP IN ${seconds}S`;
    }
    const mins = Math.ceil(seconds / 60);
    return `TOO MANY ATTEMPTS. TRY IN ${mins} MINS`;
  };

  useEffect(() => {
    if (!email) {
      router.push("/register");
      return;
    }
    inputsRef.current[0]?.focus();

    const syncCooldown = async () => {
      try {
        const res = await checkEmailCooldown({ email });
        if (res && typeof res.cooldown === "number") {
          setIsBlocked(!!res.blocked);
          setCooldown(res.cooldown);
        }
      } catch {
        setIsBlocked(false);
        setCooldown(30);
      }
    };

    syncCooldown();
  }, [email, router]);

  useEffect(() => {
    if (cooldown <= 0) {
      if (isBlocked) setIsBlocked(false); // Reset block flag when timer hits zero
      return;
    }
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown, isBlocked]);

  const handleChange = (value: string, index: number) => {
    if (loading || !/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 3) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const submitOTP = async () => {
    const code = otp.join("");
    if (code.length !== 4) {
      toast.error("PLEASE ENTER ALL 4 DIGITS");
      return;
    }
    
    setLoading(true);
    try {
      const res = await verifyemail({ email, otp: code });
      toast.success("VERIFIED");
      router.push(`/verify-phone?userId=${res.user_id}`);
    } catch (err: any) {
      toast.error("INVALID OTP");
      setOtp(["", "", "", ""]);
      inputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      const res = await resendEmailOtp({ email });
      toast.success("OTP SENT");
      setIsBlocked(false);
      if (res && typeof res.cooldown === "number") {
        setCooldown(res.cooldown);
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.error || err?.message || "";
      const matchSeconds = errorMsg.match(/\d+/);
      
      // If error context implies a block (e.g., contains 3600 or "too many attempts")
      if (errorMsg.toLowerCase().includes("block") || errorMsg.toLowerCase().includes("too many")) {
        setIsBlocked(true);
      }

      if (matchSeconds) {
        const remainingSeconds = parseInt(matchSeconds[0], 10);
        setCooldown(remainingSeconds);
        toast.error(errorMsg.toUpperCase());
      } else {
        toast.error("FAILED TO RESEND");
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm bg-[#f0ede8] border-[3px] border-[#111111] p-8">
      <div className="flex justify-center mb-8">
        <div className="w-16 h-16 bg-[#111111] flex items-center justify-center text-[#f0ede8] border-[2px] border-[#111111]">
          <MailCheck size={32} strokeWidth={3} />
        </div>
      </div>

      <div className="text-center mb-8 border-b-[3px] border-[#111111] pb-6">
        <h2 className="text-2xl font-black uppercase font-['Space_Grotesk',_sans-serif] mb-2">VERIFY EMAIL</h2>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">SENT TO {email}</p>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-6">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => { inputsRef.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="w-full aspect-square text-center text-xl font-black bg-[#fff] border-[3px] border-[#111111] outline-none focus:bg-[#fafac8]"
          />
        ))}
      </div>

      <button
        onClick={submitOTP}
        disabled={loading}
        className="w-full py-3 bg-[#111111] text-[#f0ede8] font-black uppercase tracking-widest text-sm border-[3px] border-[#111111] hover:bg-[#f0ede8] hover:text-[#111111] transition-none disabled:opacity-50 mb-4"
      >
        {loading ? "VERIFYING..." : "SUBMIT OTP"}
      </button>

      <div className="text-center">
        <button
          onClick={handleResend}
          disabled={resendLoading || cooldown > 0}
          className="text-xs font-bold uppercase tracking-wider text-[#555555] hover:text-[#111111] disabled:opacity-50 disabled:hover:text-[#555555] underline underline-offset-4 decoration-[2px]"
        >
          {cooldown > 0 ? formatCooldownText(cooldown) : "RESEND OTP"}
        </button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#f0ede8] flex items-center justify-center p-6 font-['Space_Mono',_monospace]">
      <Suspense fallback={<div className="font-black uppercase tracking-widest animate-pulse text-[#111111]">LOADING...</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}