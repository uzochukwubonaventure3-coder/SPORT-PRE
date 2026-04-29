export default function ConfidenceBar({ confidence }) {
  const pct = Math.round(confidence * 100)

  const color =
    pct >= 70
      ? 'bg-green-500'
      : pct >= 55
      ? 'bg-yellow-500'
      : 'bg-red-500'

  const textColor =
    pct >= 70
      ? 'text-green-400'
      : pct >= 55
      ? 'text-yellow-400'
      : 'text-red-400'

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-500">Confidence</span>
        <span className={`text-xs font-mono font-medium ${textColor}`}>{pct}%</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
