interface Props { id: string; name: string; theme: string; onClick?: () => void }

const COLORS: Record<string, string> = {
  'ai-boom':           'from-purple-900 to-purple-700',
  'dividend-machines': 'from-green-900 to-green-700',
  'recession-safe':    'from-blue-900 to-blue-700',
  'smart-money':       'from-yellow-900 to-yellow-700',
  'high-conviction':   'from-red-900 to-red-700',
};

export default function PlaylistCard({ id, name, theme, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`bg-gradient-to-br ${COLORS[id] || 'from-gray-900 to-gray-700'} rounded-2xl p-5 cursor-pointer hover:scale-105 transition-transform`}
    >
      <div className="text-2xl mb-3">
        {id === 'ai-boom' ? '🤖' : id === 'dividend-machines' ? '💰' : id === 'recession-safe' ? '🛡️' : id === 'smart-money' ? '🏦' : '🎯'}
      </div>
      <div className="font-bold text-white text-lg">{name}</div>
      <div className="text-sm text-gray-300 mt-1">{theme}</div>
    </div>
  );
}
