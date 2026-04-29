import { useState, useEffect, useCallback } from 'react'
import MatchCard from '../components/MatchCard'
import FilterPanel from '../components/FilterPanel'
import { getMatches, predictMatch, predictBatch, filterPicks } from '../services/api'

// ── Mock data for when backend is offline ─────────────────────────────────────
const MOCK_MATCHES = [
  { id: 1, sport: 'football', league: 'EPL', status: 'upcoming', match_date: new Date(Date.now() + 86400000).toISOString(), home_team: { name: 'Arsenal', form: ['W','W','W','D','W'] }, away_team: { name: 'Chelsea', form: ['W','L','W','W','D'] } },
  { id: 2, sport: 'football', league: 'EPL', status: 'upcoming', match_date: new Date(Date.now() + 172800000).toISOString(), home_team: { name: 'Liverpool', form: ['W','W','D','W','W'] }, away_team: { name: 'Man City', form: ['W','W','W','L','W'] } },
  { id: 3, sport: 'football', league: 'La Liga', status: 'upcoming', match_date: new Date(Date.now() + 259200000).toISOString(), home_team: { name: 'Real Madrid', form: ['W','W','W','W','D'] }, away_team: { name: 'Barcelona', form: ['D','W','W','L','W'] } },
  { id: 4, sport: 'basketball', league: 'NBA', status: 'upcoming', match_date: new Date(Date.now() + 86400000).toISOString(), home_team: { name: 'Lakers', form: ['W','L','W','W','L'] }, away_team: { name: 'Celtics', form: ['W','W','W','D','W'] } },
  { id: 5, sport: 'basketball', league: 'NBA', status: 'upcoming', match_date: new Date(Date.now() + 172800000).toISOString(), home_team: { name: 'Warriors', form: ['L','W','W','W','W'] }, away_team: { name: 'Bucks', form: ['W','W','L','W','W'] } },
  { id: 6, sport: 'football', league: 'Bundesliga', status: 'upcoming', match_date: new Date(Date.now() + 345600000).toISOString(), home_team: { name: 'Bayern Munich', form: ['W','W','W','W','W'] }, away_team: { name: 'Dortmund', form: ['W','D','W','L','W'] } },
]

const MOCK_PREDICTIONS = {
  1: { id: 1, match_id: 1, predicted_outcome: 'H', prob_home: 0.58, prob_draw: 0.22, prob_away: 0.20, confidence: 0.58, model_version: 'demo' },
  2: { id: 2, match_id: 2, predicted_outcome: 'A', prob_home: 0.31, prob_draw: 0.24, prob_away: 0.45, confidence: 0.45, model_version: 'demo' },
  3: { id: 3, match_id: 3, predicted_outcome: 'H', prob_home: 0.62, prob_draw: 0.20, prob_away: 0.18, confidence: 0.62, model_version: 'demo' },
  4: { id: 4, match_id: 4, predicted_outcome: 'A', prob_home: 0.38, prob_draw: null, prob_away: 0.62, confidence: 0.62, model_version: 'demo' },
  5: { id: 5, match_id: 5, predicted_outcome: 'H', prob_home: 0.55, prob_draw: null, prob_away: 0.45, confidence: 0.55, model_version: 'demo' },
  6: { id: 6, match_id: 6, predicted_outcome: 'H', prob_home: 0.72, prob_draw: 0.15, prob_away: 0.13, confidence: 0.72, model_version: 'demo' },
}

export default function Dashboard() {
  const [matches, setMatches] = useState([])
  const [predictions, setPredictions] = useState({})
  const [loading, setLoading] = useState(true)
  const [predicting, setPredicting] = useState({})
  const [filtering, setFiltering] = useState(false)
  const [filteredIds, setFilteredIds] = useState(null)
  const [sport, setSport] = useState('all')
  const [demoMode, setDemoMode] = useState(false)
  const [error, setError] = useState(null)

  const loadMatches = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (sport !== 'all') params.sport = sport
      const data = await getMatches(params)
      setMatches(data)

      // Auto-load predictions
      const batchData = await predictBatch({ sport: sport !== 'all' ? sport : undefined })
      const predMap = {}
      batchData.forEach(p => { predMap[p.match_id] = p })
      setPredictions(predMap)
    } catch {
      // Backend offline - use demo data
      setDemoMode(true)
      const filtered = sport === 'all' ? MOCK_MATCHES : MOCK_MATCHES.filter(m => m.sport === sport)
      setMatches(filtered)
      setPredictions(MOCK_PREDICTIONS)
    } finally {
      setLoading(false)
    }
  }, [sport])

  useEffect(() => { loadMatches() }, [loadMatches])

  const handlePredict = async (matchId) => {
    setPredicting(p => ({ ...p, [matchId]: true }))
    try {
      const pred = demoMode ? MOCK_PREDICTIONS[matchId] : await predictMatch(matchId)
      setPredictions(p => ({ ...p, [matchId]: pred }))
    } catch (e) {
      console.error(e)
    } finally {
      setPredicting(p => ({ ...p, [matchId]: false }))
    }
  }

  const handleFilter = async (filters) => {
    setFiltering(true)
    try {
      if (demoMode) {
        // Demo filter logic
        const minConf = filters.min_confidence || 0
        const ids = Object.values(MOCK_PREDICTIONS)
          .filter(p => {
            if (p.confidence < minConf) return false
            if (filters.home_only && p.predicted_outcome !== 'H') return false
            if (filters.away_only && p.predicted_outcome !== 'A') return false
            return true
          })
          .map(p => p.match_id)
        setFilteredIds(ids)
      } else {
        const result = await filterPicks(filters)
        setFilteredIds(result.picks.map(p => p.match_id))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setFiltering(false)
    }
  }

  const displayedMatches = filteredIds
    ? matches.filter(m => filteredIds.includes(m.id))
    : matches

  const stats = {
    total: matches.length,
    predicted: Object.keys(predictions).length,
    highConf: Object.values(predictions).filter(p => p.confidence >= 0.65).length,
    filtered: filteredIds?.length ?? matches.length,
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Match Predictions</h1>
          <p className="text-sm text-gray-500 mt-0.5">Upcoming fixtures with AI predictions</p>
        </div>
        <div className="flex items-center gap-2">
          {demoMode && (
            <span className="text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-1 rounded-full">Demo mode</span>
          )}
          <select
            value={sport}
            onChange={e => setSport(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-sm text-gray-200 rounded-lg px-3 py-1.5"
          >
            <option value="all">All Sports</option>
            <option value="football">Football</option>
            <option value="basketball">Basketball</option>
          </select>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Matches', value: stats.total },
          { label: 'Predicted', value: stats.predicted },
          { label: 'High Confidence', value: stats.highConf },
          { label: 'After Filter', value: stats.filtered },
        ].map(s => (
          <div key={s.label} className="card p-3">
            <p className="label mb-1">{s.label}</p>
            <p className="text-2xl font-semibold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main layout */}
      <div className="flex gap-5">
        {/* Filter panel */}
        <div className="w-56 shrink-0">
          <FilterPanel onFilter={handleFilter} loading={filtering} />
        </div>

        {/* Match cards */}
        <div className="flex-1">
          {filteredIds !== null && (
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-400">
                Showing <span className="text-white font-medium">{displayedMatches.length}</span> filtered picks
              </p>
              <button onClick={() => setFilteredIds(null)} className="text-xs text-gray-500 hover:text-gray-300">
                Clear filter
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card p-4 h-48 animate-pulse">
                  <div className="h-3 bg-gray-800 rounded w-1/3 mb-3"></div>
                  <div className="h-4 bg-gray-800 rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-gray-800 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : displayedMatches.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500 text-sm">No matches match the current filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {displayedMatches.map(match => (
                <MatchCard
                  key={match.id}
                  match={match}
                  prediction={predictions[match.id]}
                  onPredict={handlePredict}
                  loading={predicting[match.id]}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
