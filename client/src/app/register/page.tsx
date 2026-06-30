"use client";

import { useState } from "react";
import { registerUser } from "@/lib/api";
import Link from "next/link";
import { toast, Toaster } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", phone: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await registerUser({ ...form, phone: `+91${form.phone}` });
      
      const userId = res?.id;

      if (!userId) {
        throw new Error("No user ID returned from server");
      }

      toast.success("ACCOUNT CREATED! PLEASE VERIFY YOUR PHONE");

      router.push(`/verify-phone?userId=${encodeURIComponent(userId)}`);
      
    } catch (err: any) {
      toast.error(err.message?.toUpperCase() || "REGISTRATION FAILED");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ede8] flex items-center justify-center p-6 font-['Space_Mono',_monospace] text-[#111111]">
      <Toaster richColors position="top-center" />

      <div className="w-full max-w-md bg-[#f0ede8] border-[3px] border-[#111111]">
        
        {/* Header */}
        <div className="bg-[#111111] text-[#f0ede8] p-6 border-b-[3px] border-[#111111]">
          <div className="font-['Space_Grotesk',_sans-serif] font-black text-3xl uppercase tracking-tight leading-none">
            EDITORZZZ
          </div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-[#888] mt-2 font-bold">
            Where editors stop getting lowballed
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col gap-5">
          <div className="font-['Space_Grotesk',_sans-serif] font-black text-xl uppercase tracking-widest pb-3 border-b-[3px] border-[#111111]">
            CREATE ACCOUNT
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">Full Name</label>
              <input 
                className="w-full bg-[#fff] border-[3px] border-[#111111] p-3 text-sm font-bold outline-none focus:bg-[#fafac8] transition-none placeholder:text-[#888]" 
                type="text" 
                name="name" 
                placeholder="YOUR NAME" 
                value={form.name} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">Username</label>
              <input 
                className="w-full bg-[#fff] border-[3px] border-[#111111] p-3 text-sm font-bold outline-none focus:bg-[#fafac8] transition-none placeholder:text-[#888]" 
                type="text" 
                name="username" 
                placeholder="HANDLE" 
                value={form.username} 
                onChange={handleChange} 
                required 
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">Email</label>
            <input 
              className="w-full bg-[#fff] border-[3px] border-[#111111] p-3 text-sm font-bold outline-none focus:bg-[#fafac8] transition-none placeholder:text-[#888]" 
              type="email" 
              name="email" 
              placeholder="YOU@EMAIL.COM" 
              value={form.email} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">Phone</label>
            <div className="flex border-[3px] border-[#111111] bg-[#fff] focus-within:bg-[#fafac8]">
              <span className="bg-[#111111] text-[#f0ede8] px-4 py-3 text-sm font-bold flex items-center justify-center shrink-0 border-r-[3px] border-[#111111]">
                +91
              </span>
              <input 
                type="tel" 
                name="phone" 
                placeholder="9876543210" 
                value={form.phone} 
                onChange={handleChange} 
                className="w-full bg-transparent p-3 text-sm font-bold outline-none placeholder:text-[#888]" 
                required 
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">Password</label>
            <div className="flex border-[3px] border-[#111111] bg-[#fff] focus-within:bg-[#fafac8]">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="MIN. 8 CHARS"
                value={form.password}
                onChange={handleChange}
                className="w-full bg-transparent p-3 text-sm font-bold outline-none placeholder:text-[#888]"
                required
              />
              <button 
                type="button" 
                className="w-12 bg-[#111111] text-[#f0ede8] flex items-center justify-center shrink-0 border-l-[3px] border-[#111111] hover:bg-[#333] transition-none" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} strokeWidth={3} /> : <Eye size={16} strokeWidth={3} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-4 py-4 bg-[#111111] text-[#f0ede8] font-['Space_Grotesk',_sans-serif] font-black text-sm uppercase tracking-widest border-[3px] border-[#111111] hover:bg-[#fafac8] hover:text-[#111111] active:translate-x-[2px] active:translate-y-[2px] transition-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "CREATING..." : "CREATE ACCOUNT →"}
          </button>

          <div className="text-center mt-2 text-xs font-bold uppercase tracking-widest text-[#555555]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#111111] border-b-[2px] border-[#111111] hover:bg-[#111111] hover:text-[#f0ede8] pb-[1px] ml-1">
              LOG IN
            </Link>
          </div>
          
          <div className="text-center text-[9px] font-bold uppercase tracking-widest text-[#888] mt-2 leading-relaxed">
            By joining you agree to our{" "}
            <Link href="/terms" className="text-[#111111] border-b-[1px] border-[#111111]">Terms</Link>{" "}
            ·{" "}
            <Link href="/policy" className="text-[#111111] border-b-[1px] border-[#111111]">Privacy Policy</Link>
          </div>
        </form>

      </div>
    </div>
  );
}