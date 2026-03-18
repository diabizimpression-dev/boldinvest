import InvestScore from './InvestScore';
import { useRouter } from 'next/navigation';

interface Pillar { score: number; weight: number; contribution: number }
interface Props {
  ticker: string;
  company_name: string;
  invest_score: number;
  score_label: string;
  key_signals?: string[];
  pillars?: Record<string, Pillar>;
}

export default function StockCard({ ticker, company_name, invest_score, score_label, key_signals = [], pillars = {} }: Props) {
  const router = useRouter();
  const color =
    invest_score >= 80 ? 'border-green-400 text-green-400' :
    invest_score >= 65 ? 'border-blue-400 text-blue-400'  :
    invest_score >= 50 ? 'border-yellow-400 text-yellow-400' :
    'border-red-400 text-red-400';

  const labelColor =
    invest_score >= 80 ? 'text-green-400' :
    invest_score >= 65 ? 'text-blue-400'  :
    invest_score >= 50 ? 'text-yellow-400' :
    'text-red-400';

  return (
    <div
      onClick={() => { if (ticker && ticker !== 'UNDEFINED') router.push(`/stocks/${ticker}`); }}
      className='bg-gray-900 border border-gray-800 rounded-2xl p-6 flex gap-6 hover:border-gray-600 hover:bg-gray-800 transition cursor-pointer'
    >
      <div className={`w-24 h-24 border-4 rounded-full flex flex-col items-center justify-center flex-shrink-0 ${color}`}>
        <span className='text-2xl font-bold'>{invest_score}</span>
        <span className='text-xs'>/100</span>
      </div>
      <div className='flex-1 min-w-0'>
        <div className='flex items-baseline gap-2 mb-1'>
          <span className='text-xl font-bold text-white'>{ticker}</span>
          <span className='text-sm text-gray-400 truncate'>{company_name}</span>
        </div>
        <div className={`text-xs font-semibold mb-2 ${labelColor}`}>{score_label}</div>
        <div className='flex flex-wrap gap-2 mb-3'>
          {key_signals.map((s, i) => (
            <span key={i} className='text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full'>{s}</span>
          ))}
        </div>
        <div className='grid grid-cols-5 gap-1'>
          {Object.entries(pillars).map(([name, p]) => (
            <div key={name} className='text-center'>
              <div className='text-xs text-gray-500 capitalize'>{name.slice(0,4)}</div>
              <div className='text-sm font-semibold text-white'>{p.score}</div>
            </div>
          ))}
        </div>
        <div className='text-xs text-gray-600 mt-2'>Cliquez pour voir le détail →</div>
      </div>
    </div>
  );
}
