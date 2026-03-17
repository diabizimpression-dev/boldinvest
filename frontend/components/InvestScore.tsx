interface Props { score: number; label: string; size?: 'sm' | 'lg' }

export default function InvestScore({ score, label, size = 'lg' }: Props) {
  const color =
    score >= 80 ? 'text-green-400' :
    score >= 65 ? 'text-blue-400'  :
    score >= 50 ? 'text-yellow-400':
    'text-red-400';

  const ring =
    score >= 80 ? 'border-green-400' :
    score >= 65 ? 'border-blue-400'  :
    score >= 50 ? 'border-yellow-400':
    'border-red-400';

  const sz = size === 'lg' ? 'w-28 h-28 text-3xl' : 'w-16 h-16 text-xl';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`${sz} ${ring} border-4 rounded-full flex items-center justify-center font-bold ${color}`}>
        {score}
      </div>
      <span className="text-xs text-gray-400 text-center">{label}</span>
    </div>
  );
}
