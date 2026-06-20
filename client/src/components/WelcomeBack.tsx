"use client";

import { useEffect, useState } from "react";

interface Props {
  name: string;
}

export default function WelcomeToast({ name }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] animate-toast-in">
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xl min-w-[280px]">
        <div className="h-10 w-10 flex items-center justify-center bg-primary/10 text-primary rounded-full font-bold text-lg">
          {name.charAt(0)}
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium">Glad to see you back!</p>
          <p className="text-sm font-bold text-slate-900 dark:text-white">Hi, {name}</p>
        </div>
      </div>

      <style jsx>{`
        .animate-toast-in {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUp {
          from { transform: translateY(20px) scale(0.95); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}