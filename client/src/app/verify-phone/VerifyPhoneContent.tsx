// src/app/verify-phone/VerifyPhoneContent.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { verifyPhone, resendPhoneOtp } from "@/lib/api";
import { Phone } from "lucide-react";

export default function VerifyPhoneContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const userId = searchParams.get("userId");

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!userId) router.push("/register");
    inputsRef.current[0]?.focus();
  }, [userId, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChange = (value: string, index: number) => {
    if (loading || !/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 3) inputsRef.current[index + 1]?.focus();
    if (newOtp.join("").length === 4) submitOTP(newOtp.join(""));
  };

  const submitOTP = async (code: string) => {
    setLoading(true);
    try {
      const res = await verifyPhone({ user_id: userId, otp: code });
      if (res?.token) localStorage.setItem("token", res.token);
      toast.success("VERIFIED");
      router.push("/home");
    } catch (err: any) {
      toast.error("INVALID OTP");
      setOtp(["", "", "", ""]);
      inputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ede8] flex items-center justify-center p-6 font-['Space_Mono',_monospace]">
      <Toaster richColors position="top-center" />
      
      <div className="w-full max-w-sm bg-[#f0ede8] border-[3px] border-[#111111] p-8">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-[#111111] flex items-center justify-center text-[#f0ede8] border-[2px] border-[#111111]">
            <Phone size={32} strokeWidth={3} />
          </div>
        </div>

        <div className="text-center mb-8 border-b-[3px] border-[#111111] pb-6">
          <h2 className="text-2xl font-black uppercase font-['Space_Grotesk',_sans-serif] mb-2">VERIFY PHONE</h2>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">ENTER 4-DIGIT CODE</p>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-8">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputsRef.current[index] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              className="w-full aspect-square text-center text-xl font-black bg-[#fff] border-[3px] border-[#111111] outline-none focus:bg-[#fafac8]"
            />
          ))}
        </div>

        <button
          onClick={async () => {
            setResendLoading(true);
            try { 
              const res = await resendPhoneOtp({ user_id: userId });
              toast.success("OTP SENT"); 
              setCooldown(res?.cooldown || 60); 
            } catch { toast.error("FAILED"); } 
            finally { setResendLoading(false); }
          }}
          disabled={resendLoading || cooldown > 0}
          className="w-full py-3 bg-[#111111] text-[#f0ede8] font-black uppercase tracking-widest text-sm border-[3px] border-[#111111] hover:bg-[#f0ede8] hover:text-[#111111] transition-none disabled:opacity-50"
        >
          {cooldown > 0 ? `RESEND IN ${cooldown}S` : "RESEND OTP"}
        </button>
      </div>
    </div>
  );
}