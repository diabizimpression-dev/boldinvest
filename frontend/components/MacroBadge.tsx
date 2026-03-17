interface Props { regime: string; confidence: number; favored: string[] }

const REGIME_CONFIG: Record<string, { color: string; emoji: string }> = {
  expansion: { color: 'bg-green-900 text-green-300 border-green-700', emoji: '📈' },
  peak:      { color: 'bg-yellow-900 text-yellow-300 border-yellow-700', emoji: '⚠️' },
  recession: { color: 'bg-red-900 text-red-300 border-red-700', emoji: '📉' },
  recovery:  { color: 'bg-blue-900 text-blue-300 border-blue-700', emoji: '🔄' },
};

export default function MacroBadge({ regime, confidence, favored }: Props) {
  const cfg = REGIME_CONFIG[regime] || REGIME_CONFIG.expansion;
  return (
    <div className={`border rounded-2xl p-4 ${cfg.color}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{cfg.emoji}</span>
        <div>
          <div className="font-bold capitalize">{regime}</div>
          <div className="text-xs opacity-70">Confiance : {Math.round(confidence * 100)}% · Source FRED live</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {favored.map(s => (
          <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-black bg-opacity-30">{s}</span>
        ))}
      </div>
    </div>
  );
}
