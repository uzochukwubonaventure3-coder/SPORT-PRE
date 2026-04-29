import { useState } from 'react'
import { trainModel } from '../services/api'

export default function Train() {
  const [sport, setSport] = useState('football')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleTrain = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await trainModel(sport)
      setResult(data)
    } catch (e) {
      setError(e?.response?.data?.detail || 'Training failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white">Train Model</h1>
        <p className="text-sm text-gray-500 mt-0.5">Retrain the XGBoost prediction model</p>
      </div>

      <div className="card p-5 mb-4">
        <p className="label mb-4">Training Config</p>

        <div className="mb-4">
          <label className="text-sm text-gray-400 block mb-2">Sport</label>
          <div className="flex gap-2">
            {['football', 'basketball'].map(s => (
              <button
                key={s}
                onClick={() => setSport(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize border transition-colors ${
                  sport === s
                    ? 'bg-green-600/20 border-green-600/50 text-green-400'
                    : 'border-gray-700 text-gray-500 hover:text-gray-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-3 mb-4 text-xs text-gray-400 space-y-1">
          <p>• Uses historical match data from the database</p>
          <p>• Falls back to synthetic demo data if fewer than 50 matches</p>
          <p>• XGBoost with 300 estimators, max_depth=5</p>
          <p>• 80/20 train/test split with stratification</p>
        </div>

        <button
          onClick={handleTrain}
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Training in progress...
            </span>
          ) : (
            `Train ${sport.charAt(0).toUpperCase() + sport.slice(1)} Model`
          )}
        </button>
      </div>

      {error && (
        <div className="card border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {result && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <p className="text-sm font-medium text-white">Training Complete</p>
            <span className="ml-auto text-xs font-mono text-gray-500">{result.model_version}</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Accuracy', value: `${Math.round(result.accuracy * 100)}%` },
              { label: 'Precision', value: `${Math.round(result.precision * 100)}%` },
              { label: 'Recall', value: `${Math.round(result.recall * 100)}%` },
            ].map(m => (
              <div key={m.label} className="bg-gray-800/60 rounded-lg p-3 text-center">
                <p className="label mb-1">{m.label}</p>
                <p className="text-xl font-mono font-semibold text-green-400">{m.value}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500 mt-3">{result.message}</p>
        </div>
      )}
    </div>
  )
}
