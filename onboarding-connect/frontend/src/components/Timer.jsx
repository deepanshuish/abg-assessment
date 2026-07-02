export default function Timer({ progress, display, urgency }) {
  const barColor = {
    green: '#059669',
    amber: '#D97706',
    red:   '#DC2626',
  }[urgency] || '#059669';

  const textColor = {
    green: '#059669',
    amber: '#D97706',
    red:   '#DC2626',
  }[urgency] || '#059669';

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="h-1 bg-[#E5E5E5] w-full">
        <div
          className="h-full transition-all duration-1000 ease-linear"
          style={{ width: `${Math.max(0, progress * 100)}%`, background: barColor }}
        />
      </div>
      <div className="absolute top-3 right-4">
        <span
          className={`text-xs font-bold tabular-nums ${urgency === 'red' ? 'animate-pulse' : ''}`}
          style={{ color: textColor }}
        >
          {display}
        </span>
      </div>
    </div>
  );
}
