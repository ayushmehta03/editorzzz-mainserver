// src/app/verify-phone/page.tsx
import { Suspense } from "react";
import VerifyPhoneContent from "./VerifyPhoneContent";

export default function VerifyPhonePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f0ede8] flex items-center justify-center font-black uppercase tracking-widest text-[#111111]">
        LOADING...
      </div>
    }>
      <VerifyPhoneContent />
    </Suspense>
  );
}