import { useState } from 'react'

const LEAGUES = ['EPL', 'La Liga', 'Bundesliga', 'NBA', 'Serie A', 'Ligue 1']

export default function FilterPanel({ onFilter, loading }) {
  const [filters, setFilters] = useState({
    min_confidence: 0.55,
    home_only: false,
    away_only: false,
    leagues: [],
    min_form_score: 0,
    exclude_injuries: false,
  })

  const update = (key, value) => setFilters(prev => ({ ...prev, [key]: value }))

  const toggleLeague = (league) => {
    setFilters(prev => ({
      ...prev,
      leagues: prev.leagues.includes(league)
        ? prev.leagues.filter(l => l !== league)
        : [...prev.leagues, league],
    }))
  }

  const handleApply = () => onFilter(filters)

  const handleReset = () => {
    const defaults = {
      min_confidence: 0.55,
      home_only: false,
      away_only: false,
      leagues: [],
      min_form_score: 0,
      exclude_injuries: false,
    }
    setFilters(defaults)
    onFilter(defaults)
  }

  return (
    <div className="card p-4 flex flex-col gap-5">
      <div>
        <p className="label mb-3">Filters</p>
      </div>

      {/* Min confidence */}
      <div>
        <div className="flex justify-between mb-2">
          <label className="text-sm text-gray-400">Min Confidence</label>
          <span className="text-sm font-mono font-medium text-green-400">
            {Math.round(filters.min_confidence * 100)}%
          </span>
        </div>
        <input
          type="range"
          min="0.40"
          max="0.95"
          step="0.05"
          value={filters.min_confidence}
          onChange={e => update('min_confidence', parseFloat(e.target.value))}
          className="w-full accent-green-500"
        />
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <span>40%</span>
          <span>95%</span>
        </div>
      </div>

      {/* Home/Away toggle */}
      <div>
        <label className="text-sm text-gray-400 block mb-2">Pick Type</label>
        <div className="flex gap-2">
          {['Any', 'Home only', 'Away only'].map(opt => (
            <button
              key={opt}
              onClick={() => {
                update('home_only', opt === 'Home only')
                update('away_only', opt === 'Away only')
              }}
              className={`flex-1 text-xs py-1.5 rounded-lg border transition-colors ${
                (opt === 'Any' && !filters.home_only && !filters.away_only) ||
                (opt === 'Home only' && filters.home_only) ||
                (opt === 'Away only' && filters.away_only)
                  ? 'bg-green-600/20 border-green-600/50 text-green-400'
                  : 'border-gray-700 text-gray-500 hover:text-gray-300'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Min form score */}
      <div>
        <div className="flex justify-between mb-2">
          <label className="text-sm text-gray-400">Min Form Score</label>
          <span className="text-sm font-mono font-medium text-white">{filters.min_form_score}/15</span>
        </div>
        <input
          type="range"
          min="0"
          max="15"
          step="1"
          value={filters.min_form_score}
          onChange={e => update('min_form_score', parseInt(e.target.value))}
          className="w-full accent-green-500"
        />
      </div>

      {/* League selector */}
      <div>
        <label className="text-sm text-gray-400 block mb-2">Leagues</label>
        <div className="flex flex-wrap gap-1.5">
          {LEAGUES.map(lg => (
            <button
              key={lg}
              onClick={() => toggleLeague(lg)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                filters.leagues.includes(lg)
                  ? 'bg-blue-600/20 border-blue-600/50 text-blue-400'
                  : 'border-gray-700 text-gray-500 hover:text-gray-300'
              }`}
            >
              {lg}
            </button>
          ))}
        </div>
      </div>

      {/* Injury toggle */}
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-400">Exclude injuries</label>
        <button
          onClick={() => update('exclude_injuries', !filters.exclude_injuries)}
          className={`relative w-10 h-5 rounded-full transition-colors ${
            filters.exclude_injuries ? 'bg-green-600' : 'bg-gray-700'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
              filters.exclude_injuries ? 'translate-x-5' : ''
            }`}
          />
        </button>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-1">
        <button onClick={handleApply} disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
          {loading ? 'Filtering...' : 'Apply Filters'}
        </button>
        <button onClick={handleReset} className="btn-secondary px-3">
          Reset
        </button>
      </div>
    </div>
  )
}
