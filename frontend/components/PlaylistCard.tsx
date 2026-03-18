"use client";
import { useRouter } from "next/navigation";

interface Props { id: string; name: string; theme: string }

const COLORS: Record<string, string> = {
  "ai-boom":           "from-purple-900 to-purple-700",
  "dividend-machines": "from-green-900 to-green-700",
  "recession-safe":    "from-blue-900 to-blue-700",
  "smart-money":       "from-yellow-900 to-yellow-700",
  "high-conviction":   "from-red-900 to-red-700",
};

const EMOJIS: Record<string, string> = {
  "ai-boom": "🤖", "dividend-machines": "💰",
  "recession-safe": "🛡️", "smart-money": "🏦", "high-conviction": "🎯",
};

export default function PlaylistCard({ id, name, theme }: Props) {
  const router = useRouter();
  return (
    <div
      onClick={() => router.push(`/playlists/${id}`)}
      className={`bg-gradient-to-br ${COLORS[id] || "from-gray-900 to-gray-700"} rounded-2xl p-5 cursor-pointer hover:scale-105 transition-transform`}
    >
      <div className="text-2xl mb-3">{EMOJIS[id] || "📊"}</div>
      <div className="font-bold text-white text-lg">{name}</div>
      <div className="text-sm text-gray-300 mt-1">{theme}</div>
      <div className="text-xs text-gray-400 mt-3">Voir les 10 actions →</div>
    </div>
  );
}
