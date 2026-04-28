import { useState, useEffect } from 'react'
import { getMonthlyStats } from '../../api/stats'
import { getAllSeasons } from '../../api/seasons'
import { Calendar, TrendingUp, Package } from 'lucide-react'

export default function FactoryStats() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [monthlyStats, setMonthlyStats] = useState([])

  useEffect(() => {
    fetchSeasons()
  }, [])

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      const seasonList = response.data || []
      setSeasons(seasonList)
      if (seasonList.length > 0) {
        const seasonId = seasonList[0].seasonID || seasonList[0].id
        setSelectedSeason(seasonId)
        await fetchStats(seasonId)
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async (seasonId) => {
    setLoading(true)
    try {
      const monthlyRes = await getMonthlyStats(seasonId)
      setMonthlyStats(monthlyRes.data || [])
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSeasonChange = async (seasonId) => {
    setSelectedSeason(seasonId)
    await fetchStats(seasonId)
  }

  // Calculate running totals
  let runningKgTotal = 0
  let runningBatchTotal = 0
  const statsWithRunning = monthlyStats.map(month => {
    runningKgTotal += month.totalKg || month.kg || 0
    runningBatchTotal += month.batchesClosed || month.batches || 0
    return {
      ...month,
      totalKg: month.totalKg || month.kg || 0,
      batchesClosed: month.batchesClosed || month.batches || 0,
      runningKgTotal,
      runningBatchTotal
    }
  })

  const seasonKgTotal = statsWithRunning.reduce((sum, m) => sum + m.totalKg, 0)
  const seasonBatchTotal = statsWithRunning.reduce((sum, m) => sum + m.batchesClosed, 0)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Factory Statistics</h1>
          <p className="text-gray-500 text-sm">Batches closed per month</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => handleSeasonChange(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Season Totals - Two separate cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 rounded-xl p-3 text-center">
          <p className="text-xs text-green-600">Total Cherries</p>
          <p className="text-xl font-bold text-green-700">{seasonKgTotal.toLocaleString()} kg</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3 text-center">
          <p className="text-xs text-green-600">Total Batches</p>
          <p className="text-xl font-bold text-green-700">{seasonBatchTotal}</p>
        </div>
      </div>

      {/* Monthly Cards */}
      <div className="space-y-3">
        {statsWithRunning.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No batches closed yet</p>
          </div>
        ) : (
          statsWithRunning.map((month, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">{month.month}</h3>
              </div>
              
              {/* Monthly Values */}
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-gray-100">
                <div>
                  <p className="text-xs text-gray-400">Cherries</p>
                  <p className="text-lg font-bold text-green-700">{month.totalKg.toLocaleString()} kg</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Batches</p>
                  <p className="text-lg font-bold text-green-700">{month.batchesClosed}</p>
                </div>
              </div>
              
              {/* Running Totals */}
              <div className="pt-2">
                <p className="text-xs text-gray-400">Running Totals</p>
                <div className="flex justify-between mt-1">
                  <span className="text-sm text-green-600">{month.runningKgTotal.toLocaleString()} kg</span>
                  <span className="text-sm text-green-600">{month.runningBatchTotal} batches</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
