import ConfidenceBar from './ConfidenceBar'

const OUTCOME_LABELS = { H: 'Home Win', D: 'Draw', A: 'Away Win' }
const OUTCOME_COLORS = {
  H: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  D: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  A: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

const SPORT_ICONS = {
  football: '⚽',
  basketball: '🏀',
}

function ProbBar({ label, prob, isWinner }) {
  const pct = Math.round((prob || 0) * 100)
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`w-14 shrink-0 ${isWinner ? 'text-white font-medium' : 'text-gray-500'}`}>{label}</span>
      <div className="flex-1 h-1 bg-gray-800 rounded-full">
        <div
          className={`h-full rounded-full ${isWinner ? 'bg-green-500' : 'bg-gray-600'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`w-8 text-right font-mono ${isWinner ? 'text-white' : 'text-gray-600'}`}>{pct}%</span>
    </div>
  )
}

export default function MatchCard({ match, prediction, onPredict, loading }) {
  const homeTeam = match?.home_team?.name || 'Home Team'
  const awayTeam = match?.away_team?.name || 'Away Team'
  const league = match?.league || 'Unknown League'
  const sport = match?.sport || 'football'
  const matchDate = match?.match_date
    ? new Date(match.match_date).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'TBD'

  return (
    <div className="card p-4 hover:border-gray-700 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-base">{SPORT_ICONS[sport]}</span>
          <div>
            <span className="text-xs font-medium text-gray-400">{league}</span>
            <p className="text-xs text-gray-600 mt-0.5">{matchDate}</p>
          </div>
        </div>
        {prediction && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${OUTCOME_COLORS[prediction.predicted_outcome]}`}>
            {OUTCOME_LABELS[prediction.predicted_outcome]}
          </span>
        )}
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-center flex-1">
          <p className="font-semibold text-white text-sm">{homeTeam}</p>
          <p className="text-xs text-gray-500 mt-0.5">Home</p>
        </div>
        <div className="px-3 py-1 rounded-lg bg-gray-800 text-gray-500 text-xs font-mono">VS</div>
        <div className="text-center flex-1">
          <p className="font-semibold text-white text-sm">{awayTeam}</p>
          <p className="text-xs text-gray-500 mt-0.5">Away</p>
        </div>
      </div>

      {/* Prediction probabilities */}
      {prediction ? (
        <div className="space-y-1.5 mb-3">
          <ProbBar label="Home" prob={prediction.prob_home} isWinner={prediction.predicted_outcome === 'H'} />
          {prediction.prob_draw != null && (
            <ProbBar label="Draw" prob={prediction.prob_draw} isWinner={prediction.predicted_outcome === 'D'} />
          )}
          <ProbBar label="Away" prob={prediction.prob_away} isWinner={prediction.predicted_outcome === 'A'} />
        </div>
      ) : (
        <div className="h-12 flex items-center justify-center">
          <button
            onClick={() => onPredict(match.id)}
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Predicting...' : 'Generate Prediction'}
          </button>
        </div>
      )}

      {prediction && (
        <ConfidenceBar confidence={prediction.confidence} />
      )}
    </div>
  )
}
