import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getFarmerEarningsStatement } from '../../api/settlement'
import { getAllSeasons } from '../../api/seasons'
import { DollarSign, TrendingDown, Shield, Award, Calendar, Coffee, TrendingUp } from 'lucide-react'

export default function Earnings() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [statement, setStatement] = useState(null)

  const farmerId = user?.farmerId || 'F-001'
  const farmerName = user?.farmerName || farmerId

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
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchEarnings()
    }
  }, [selectedSeason])

  const fetchEarnings = async () => {
    setLoading(true)
    try {
      const response = await getFarmerEarningsStatement(farmerId, selectedSeason)
      setStatement(response.data)
    } catch (error) {
      console.error('Error fetching earnings:', error)
      setStatement(null)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return `KES ${amount?.toLocaleString() || 0}`
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Earnings</h1>
          <p className="text-gray-500 text-base mt-1">Your coffee earnings summary</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-base bg-white"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-green-700 to-green-900 rounded-xl p-5 text-white">
        <div className="flex items-center gap-2 mb-1">
          <Coffee className="w-6 h-6" />
          <span className="text-base opacity-80">Hello, {farmerName}</span>
        </div>
        <p className="text-sm opacity-70">Season {selectedSeason}</p>
      </div>

      {!statement ? (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
          <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-base text-gray-500">No earnings data available</p>
          <p className="text-sm text-gray-400 mt-1">Complete coffee sales to see earnings</p>
        </div>
      ) : (
        <>
          {/* Gross Earnings */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-base font-medium text-gray-900">Gross Earnings</p>
                  <p className="text-sm text-gray-400">Before deductions</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(statement.grossEarnings)}</p>
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <p className="text-base font-medium text-gray-900">Deductions</p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-base text-gray-600">Milling Fee (5%)</span>
                </div>
                <span className="text-base text-red-600">- {formatCurrency(statement.millingFee)}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-base text-gray-600">Levy Fee (1%)</span>
                </div>
                <span className="text-base text-red-600">- {formatCurrency(statement.levyFee)}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-base text-gray-600">Loan Repayments</span>
                </div>
                <span className="text-base text-red-600">- {formatCurrency(statement.totalLoans)}</span>
              </div>
            </div>
          </div>

          {/* Net Payout */}
          <div className="bg-green-50 rounded-xl p-5 border border-green-100">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-base font-medium text-gray-900">Net Payout</p>
                <p className="text-sm text-green-600">What you take home</p>
              </div>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(statement.netPayout)}</p>
            </div>
            {!statement.settled && (
              <div className="mt-3 pt-2 border-t border-green-200">
                <p className="text-sm text-green-500 flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  Live preview - Final when season closes
                </p>
              </div>
            )}
            {statement.settled && (
              <div className="mt-3 pt-2 border-t border-green-200">
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  ✓ Settled - Payment completed
                </p>
              </div>
            )}
          </div>

          {/* Season Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-sm text-green-600">Total Earnings</p>
              <p className="text-xl font-bold text-green-700">{formatCurrency(statement.grossEarnings)}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <Award className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-sm text-green-600">Net Received</p>
              <p className="text-xl font-bold text-green-700">{formatCurrency(statement.netPayout)}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
