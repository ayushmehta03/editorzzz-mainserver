"use client";

import { motion } from "framer-motion";

export default function VoteLeaderboard({ data }: any) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow">
      <h2 className="text-xl font-bold mb-4">Leaderboard</h2>

      <div className="space-y-3">
        {data?.map((user: any, i: number) => (
          <motion.div
            key={user.user_id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex justify-between items-center bg-slate-50 p-3 rounded-xl"
          >
            <div className="flex gap-3 items-center">
              <span className="font-bold">{user.rank}</span>

              <div>
                <p className="font-semibold">{user.username}</p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-bold">{user.votes}</p>
              <p className="text-xs text-gray-400">Votes</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}