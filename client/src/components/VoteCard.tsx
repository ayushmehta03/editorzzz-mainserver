"use client";

import { motion } from "framer-motion";

export default function VoteCard({ data, onVote, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden"
    >
      <div className="relative">
        <img
          src={data.media_url}
          className="w-full h-48 object-cover"
        />

        {data.is_voted && (
          <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full text-xs font-bold text-green-600 shadow">
            ✓ Voted
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg">{data.title}</h3>

        <p className="text-sm text-gray-500 mb-3">
          Votes: {data.votes}
        </p>

        <button
          disabled={data.is_voted}
          onClick={() => onVote(data.id)}
          className={`w-full py-2 rounded-xl font-semibold transition ${
            data.is_voted
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:scale-95"
          }`}
        >
          {data.is_voted ? "Voted" : "Vote Now"}
        </button>
      </div>
    </motion.div>
  );
}