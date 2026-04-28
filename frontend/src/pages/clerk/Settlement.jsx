import { useState, useEffect } from 'react'
import { getFarmerEarningsStatement, getFarmerEarningsHistory } from '../../api/settlement'
import { getAllSeasons } from '../../api/seasons'
import axios from 'axios'
import { DollarSign, Search, FileText, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settlement() {
  const [loading, setLoading] = useState(false)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [searchFarmerId, setSearchFarmerId] = useState('')
  const [farmer, setFarmer] = useState(null)
  const [statement, setStatement] = useState(null)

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
    }
  }

  const getAuthToken = () => {
    return localStorage.getItem('token')
  }

  const handleSearchFarmer = async () => {
    if (!searchFarmerId) {
      toast.error('Please enter a Farmer ID')
      return
    }
    
    setLoading(true)
    try {
      // Get farmer details directly with axios
      const token = getAuthToken()
      const farmerRes = await axios.get(`http://localhost:3001/api/farmers/${searchFarmerId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      console.log('Farmer response:', farmerRes.data)
      setFarmer(farmerRes.data)
      
      // Get earnings statement
      const statementRes = await getFarmerEarningsStatement(searchFarmerId, selectedSeason)
      console.log('Statement response:', statementRes.data)
      
      if (statementRes.data && Object.keys(statementRes.data).length > 0) {
        setStatement(statementRes.data)
        toast.success(`Found earnings for ${searchFarmerId}`)
      } else {
        setStatement(null)
        toast.info(`No earnings found for farmer ${searchFarmerId} in season ${selectedSeason}`)
      }
      
    } catch (error) {
      console.error('Error fetching farmer data:', error)
      toast.error('Farmer not found')
      setFarmer(null)
      setStatement(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settlement</h1>
          <p className="text-gray-500 mt-1">View farmer earnings and process settlements</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Search Farmer */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold mb-4">View Farmer Earnings</h2>
        <div className="flex gap-4">
          <input
            type="text"
            value={searchFarmerId}
            onChange={(e) => setSearchFarmerId(e.target.value.toUpperCase())}
            placeholder="Enter Farmer ID (e.g., F-001)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
          />
          <button
            onClick={handleSearchFarmer}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* Farmer Info */}
      {farmer && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{farmer.name}</h2>
              <p className="text-gray-600">{farmer.farmerID}</p>
              <p className="text-sm text-gray-500 mt-1">{farmer.phone} | {farmer.location}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Season</p>
              <p className="font-semibold">{selectedSeason}</p>
            </div>
          </div>
        </div>
      )}

      {/* Earnings Statement */}
      {farmer && statement && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 bg-gradient-to-r from-green-50 to-white border-b border-gray-100">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Earnings Statement</h2>
              {statement.settled ? (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">FINAL SETTLED</span>
              ) : (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">LIVE PREVIEW</span>
              )}
            </div>
          </div>
          
          <div className="p-5 space-y-4">
            {/* Gross Earnings */}
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-green-600" />
                <span className="font-medium text-gray-700">Gross Earnings</span>
              </div>
              <span className="text-2xl font-bold text-green-600">KES {statement.grossEarnings?.toLocaleString() || 0}</span>
            </div>

            {/* Deductions */}
            <div className="border-t border-gray-100 pt-4">
              <h3 className="font-medium text-gray-700 mb-3">Deductions</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Milling Fee</span>
                  <span>- KES {statement.millingFee?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Levy Fee</span>
                  <span>- KES {statement.levyFee?.toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Loan Repayments</span>
                  <span>- KES {statement.totalLoans?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>

            {/* Net Payout */}
            <div className="border-t border-gray-100 pt-4 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Net Payout</span>
                <span className="text-2xl font-bold text-green-600">KES {statement.netPayout?.toLocaleString() || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No Data State */}
      {searchFarmerId && farmer && !statement && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Earnings Found</h3>
          <p className="text-gray-500 mt-1">Farmer {searchFarmerId} has no earnings for season {selectedSeason}</p>
          <p className="text-sm text-gray-400 mt-2">Complete buyer payments to generate earnings</p>
        </div>
      )}

      {/* Initial State */}
      {!searchFarmerId && !farmer && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Search for a Farmer</h3>
          <p className="text-gray-500 mt-1">Enter a Farmer ID to view earnings and settlement</p>
        </div>
      )}
    </div>
  )
}
