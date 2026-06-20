"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Send,
  Info,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";

import { reportpost } from "@/lib/api";

export default function ReportPage() {

  const { id } = useParams();
  const router = useRouter();

  const [reason, setReason] = useState("Inappropriate Content");
  const [info, setInfo] = useState("");

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(false);
  const [alreadyReported, setAlreadyReported] = useState(false);

  const reasons = [
    "Inappropriate Content",
    "Plagiarism",
    "Harassment",
    "Spam",
    "Other",
  ];

  async function handleSubmit() {

    try {

      setLoading(true);

      await reportpost(id as string, {
        reason,
        info,
      });

      setSuccess(true);

    } catch (err: any) {

      if (err.status === 409) {
        setAlreadyReported(true);
      } else {
        alert(err.message || "Unable to report");
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex justify-center">

      <div className="w-full max-w-xl bg-white dark:bg-slate-900 shadow-xl flex flex-col min-h-screen">


        <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">

          <div className="flex items-center p-4">

            <button
              onClick={() => router.back()}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft size={20} />
            </button>

            <h2 className="ml-3 text-lg font-bold">
              Report Content
            </h2>

          </div>

        </header>


        <main className="flex-1 overflow-y-auto">

          <section className="p-4">

            <h3 className="text-sm font-bold uppercase opacity-70 mb-4">
              Reason for reporting
            </h3>

            <div className="space-y-3">

              {reasons.map((item) => (

                <motion.label
                  key={item}
                  whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-4 rounded-xl border p-4 cursor-pointer transition
                  ${
                    reason === item
                      ? "border-primary bg-primary/10"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >

                  <input
                    type="radio"
                    checked={reason === item}
                    onChange={() => setReason(item)}
                    className="accent-primary"
                  />

                  <p className="text-sm font-medium">
                    {item}
                  </p>

                </motion.label>

              ))}

            </div>

          </section>

          <section className="p-4 pt-2">

            <span className="text-sm font-bold uppercase opacity-70 block mb-2">
              Additional Details
            </span>

            <textarea
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              placeholder="Tell us more about why you are reporting this content..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 min-h-[120px]"
            />

            <div className="mt-3 flex items-start gap-2 text-slate-500 text-xs">

              <Info size={16} />

              <p>
                Your report is anonymous. We review reports within 24 hours.
              </p>

            </div>

          </section>

        </main>


        <footer className="p-4 border-t border-slate-200 dark:border-slate-800">

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
          >

            {loading ? "Submitting..." : "Submit Report"}

            <Send size={18} />

          </motion.button>

        </footer>

      </div>


      <AnimatePresence>

        {success && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50"
          >

            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-xs w-full text-center shadow-2xl"
            >

              <div className="flex justify-center mb-4 text-green-500">
                <CheckCircle size={48} />
              </div>

              <h4 className="text-xl font-bold mb-2">
                Report Submitted
              </h4>

              <p className="text-sm text-slate-500 mb-6">
                Thank you for helping keep the community safe.
              </p>

              <button
                onClick={() => router.back()}
                className="w-full bg-slate-900 text-white dark:bg-white dark:text-black py-3 rounded-xl"
              >
                Done
              </button>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>


      <AnimatePresence>

        {alreadyReported && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50"
          >

            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-xs w-full text-center shadow-2xl"
            >

              <div className="flex justify-center mb-4 text-blue-500">
                <ShieldCheck size={48} />
              </div>

              <h4 className="text-xl font-bold mb-2">
                Report Already Submitted
              </h4>

              <p className="text-sm text-slate-500 mb-6">
                Your report has already been registered successfully.
                We are looking into the matter.
              </p>

              <button
                onClick={() => router.back()}
                className="w-full bg-slate-900 text-white dark:bg-white dark:text-black py-3 rounded-xl"
              >
                Done
              </button>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}