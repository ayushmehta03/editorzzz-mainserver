"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trophy, Mail, Lock } from "lucide-react";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1100";

export default function LoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier,
          password,
        }),
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        throw new Error("SERVER ERROR: INVALID RESPONSE");
      }

      if (!res.ok) {
        if (res.status === 403) {
          if (data.redirect === "/verify-email") {
            router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
            return; // Stop execution, leave loading=true while routing
          }

          if (data.redirect === "/verify-phone") {
            router.push(`/verify-phone?userId=${encodeURIComponent(data.id)}`);
            return; // Stop execution, leave loading=true while routing
          }
        }

        throw new Error(data?.error || data?.message || "LOGIN FAILED");
      }

      // Set token securely
      localStorage.setItem("token", data.token);

      // Force a hard navigation to /home. 
      // This ensures your ProtectedRoute components freshly read the localStorage token without Next.js caching issues.
      window.location.href = "/home";

    } catch (err: any) {
      setError(err.message.toUpperCase());
      // ONLY reset loading on error. If successful, keep it "AUTHENTICATING..." until the page unmounts.
      setLoading(false); 
    }
  }

  return (
    <div className="min-h-screen bg-[#f0ede8] text-[#111111] font-['Space_Mono',_monospace] flex items-center justify-center p-6">
      
      <div className="w-full max-w-md bg-[#f0ede8] border-[3px] border-[#111111] p-8 md:p-10 relative">
        
        {/* Brutalist Header */}
        <div className="flex flex-col items-center mb-10 text-center border-b-[3px] border-[#111111] pb-8">
          <div className="w-16 h-16 bg-[#111111] border-[2px] border-[#111111] flex items-center justify-center mb-6">
            <Trophy className="text-[#f0ede8]" size={32} strokeWidth={3} />
          </div>

          <h1 className="text-4xl font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-tight">
            Editorzzz
          </h1>
          <p className="text-[#111111] font-bold text-sm mt-3 uppercase tracking-widest bg-[#fafac8] px-3 py-1 border-[2px] border-[#111111] inline-block">
            Stop getting lowballed.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-[#111111] uppercase tracking-widest mb-2">
              Email or Username
            </label>
            <div className="relative">
              <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center border-r-[3px] border-[#111111] bg-[#f0ede8] z-10">
                <Mail size={18} strokeWidth={3} />
              </div>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="EDITOR@EXAMPLE.COM"
                className="w-full bg-[#fff] border-[3px] border-[#111111] py-3 pl-16 pr-4 text-sm font-['Space_Mono',_monospace] font-bold focus:bg-[#fafac8] focus:outline-none transition-none rounded-none placeholder:text-[#888888]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="block text-[10px] font-bold text-[#111111] uppercase tracking-widest">
                Password
              </label>
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-[10px] font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-[#f0ede8] px-1 transition-none"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center border-r-[3px] border-[#111111] bg-[#f0ede8] z-10">
                <Lock size={18} strokeWidth={3} />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#fff] border-[3px] border-[#111111] py-3 pl-16 pr-4 text-sm font-['Space_Mono',_monospace] font-bold focus:bg-[#fafac8] focus:outline-none transition-none rounded-none placeholder:text-[#888888]"
              />
            </div>
          </div>

          {/* Error Block */}
          {error && (
            <div className="bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] p-3 text-xs font-bold uppercase tracking-widest text-center">
              ⚠ {error}
            </div>
          )}

          {/* Brutalist Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] text-[#f0ede8] border-[3px] border-[#111111] py-4 mt-4 font-['Space_Grotesk',_sans-serif] font-black uppercase tracking-[0.08em] text-lg hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? "AUTHENTICATING..." : "LOG IN"}
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-8 pt-6 border-t-[3px] border-[#111111] text-center">
          <p className="text-[10px] font-bold text-[#111111] uppercase tracking-widest flex items-center justify-center gap-2">
            NO ACCOUNT YET?
            <button
              onClick={() => router.push("/register")}
              className="bg-[#111111] text-[#f0ede8] px-3 py-1 hover:bg-[#fafac8] hover:text-[#111111] border-[2px] border-[#111111] transition-none"
            >
              SIGN UP
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}