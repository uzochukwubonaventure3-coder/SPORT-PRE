import { useState, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts'
import { getAnalytics } from '../services/api'

// Mock analytics for demo mode
const MOCK_ANALYTICS = {
  overall_accuracy: 0.647,
  total_predictions: 248,
  correct_predictions: 160,
  by_sport: {
    football: { total: 180, correct: 118 },
    basketball: { total: 68, correct: 42 },
  },
  by_league: {
    EPL: { total: 80, correct: 54 },
    'La Liga': { total: 60, correct: 38 },
    NBA: { total: 68, correct: 42 },
    Bundesliga: { total: 40, correct: 26 },
  },
  history: [
    { date: '2025-01-01', accuracy: 0.58, total: 18, correct: 10 },
    { date: '2025-01-08', accuracy: 0.61, total: 22, correct: 13 },
    { date: '2025-01-15', accuracy: 0.64, total: 19, correct: 12 },
    { date: '2025-01-22', accuracy: 0.60, total: 21, correct: 13 },
    { date: '2025-01-29', accuracy: 0.68, total: 20, correct: 14 },
    { date: '2025-02-05', accuracy: 0.65, total: 23, correct: 15 },
    { date: '2025-02-12', accuracy: 0.70, total: 22, correct: 16 },
    { date: '2025-02-19', accuracy: 0.67, total: 24, correct: 16 },
    { date: '2025-02-26', accuracy: 0.72, total: 25, correct: 18 },
    { date: '2025-03-05', accuracy: 0.69, total: 22, correct: 15 },
    { date: '2025-03-12', accuracy: 0.68, total: 20, correct: 14 },
    { date: '2025-03-19', accuracy: 0.71, total: 18, correct: 13 },
  ],
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-mono font-medium">{typeof p.value === 'number' && p.value < 1 ? `${Math.round(p.value * 100)}%` : p.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => setData(MOCK_ANALYTICS))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-800 rounded w-40"></div>
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-800 rounded-xl"></div>)}
          </div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    )
  }

  const leagueData = Object.entries(data.by_league || {}).map(([name, stats]) => ({
    name,
    accuracy: Math.round((stats.correct / stats.total) * 100),
    total: stats.total,
    correct: stats.correct,
  }))

  const historyData = data.history.map(h => ({
    ...h,
    accuracyPct: Math.round(h.accuracy * 100),
    dateLabel: new Date(h.date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
  }))

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Model performance over time</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <p className="label mb-2">Overall Accuracy</p>
          <p className="text-3xl font-semibold text-green-400">
            {Math.round(data.overall_accuracy * 100)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">All time</p>
        </div>
        <div className="card p-4">
          <p className="label mb-2">Total Predictions</p>
          <p className="text-3xl font-semibold text-white">{data.total_predictions}</p>
          <p className="text-xs text-gray-500 mt-1">{data.correct_predictions} correct</p>
        </div>
        <div className="card p-4">
          <p className="label mb-2">Sports Coverage</p>
          <div className="space-y-2 mt-1">
            {Object.entries(data.by_sport || {}).map(([sport, stats]) => (
              <div key={sport} className="flex items-center justify-between">
                <span className="text-sm capitalize text-gray-400">{sport}</span>
                <span className="text-sm font-mono text-white">
                  {Math.round((stats.correct / stats.total) * 100)}%
                  <span className="text-gray-600 text-xs ml-1">({stats.total})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Accuracy over time */}
      <div className="card p-5 mb-5">
        <p className="text-sm font-medium text-gray-300 mb-4">Accuracy Over Time (Weekly)</p>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={historyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="dateLabel" tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} />
            <YAxis domain={[40, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} tickFormatter={v => `${v}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="accuracyPct" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 3 }} name="Accuracy" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Accuracy by league */}
      <div className="card p-5">
        <p className="text-sm font-medium text-gray-300 mb-4">Accuracy by League</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={leagueData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} tickFormatter={v => `${v}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="accuracy" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Accuracy %" />
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {leagueData.map(l => (
            <div key={l.name} className="flex items-center justify-between px-3 py-2 bg-gray-800/50 rounded-lg">
              <span className="text-sm text-gray-400">{l.name}</span>
              <div className="text-right">
                <span className="text-sm font-mono text-white">{l.accuracy}%</span>
                <span className="text-xs text-gray-600 ml-2">{l.correct}/{l.total}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
