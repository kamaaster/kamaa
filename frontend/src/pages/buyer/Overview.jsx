import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAvailableBatches } from '../../api/purchases'
import { getAllSeasons } from '../../api/seasons'
import { Package, Award, TrendingUp, ShoppingCart, DollarSign } from 'lucide-react'
import StatCard from '../../components/StatCard'

export default function BuyerOverview() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [availableBatches, setAvailableBatches] = useState([])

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
        fetchBatches(seasonId)
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
      setLoading(false)
    }
  }

  const fetchBatches = async (seasonId) => {
    setLoading(true)
    try {
      const response = await getAvailableBatches(seasonId)
      const allBatches = response.data || []
      setAvailableBatches(allBatches)
    } catch (error) {
      console.error('Error fetching batches:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSeasonChange = (seasonId) => {
    setSelectedSeason(seasonId)
    fetchBatches(seasonId)
  }

  // Calculate stats from available batches
  const certifiedCount = availableBatches.length
  const totalAA = availableBatches.reduce((sum, b) => sum + (b.aaKg || 0), 0)
  const myOffersCount = availableBatches.filter(b => b.buyerMSP === 'Org3MSP').length
  const totalSpent = availableBatches
    .filter(b => b.buyerMSP === 'Org3MSP')
    .reduce((sum, b) => sum + ((b.aaKg * b.aaPricePerKg) + (b.abKg * b.abPricePerKg) + (b.cKg * b.cPricePerKg)), 0)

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Buyer Dashboard</h1>
        <p className="text-gray-500 mt-1">Certified coffee batches available for purchase</p>
      </div>

      {seasons.length > 0 && (
        <div className="flex justify-end">
          <select
            value={selectedSeason}
            onChange={(e) => handleSeasonChange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <StatCard title="Certified Batches" value={certifiedCount} icon={Award} color="green" />
        <StatCard title="AA Available" value={`${totalAA} kg`} icon={TrendingUp} color="coffee" />
        <StatCard title="My Offers" value={myOffersCount} icon={ShoppingCart} color="blue" />
        <StatCard title="Total Spent" value={formatCurrency(totalSpent)} icon={DollarSign} color="purple" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Available Batches</h2>
            <button 
              onClick={() => navigate('/buyer/available')}
              className="text-sm text-green-600 hover:text-green-700"
            >
              View all →
            </button>
          </div>
        </div>
        
        {availableBatches.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No certified batches available for Season {selectedSeason}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {availableBatches.slice(0, 3).map((batch) => (
              <div key={batch.batchID} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900">{batch.batchID}</p>
                    <div className="flex gap-3 text-sm text-gray-500">
                      <span className="text-green-600">AA: {batch.aaKg || 0}kg</span>
                      <span className="text-blue-600">AB: {batch.abKg || 0}kg</span>
                      <span className="text-yellow-600">C: {batch.cKg || 0}kg</span>
                    </div>
                    {batch.buyerMSP === 'Org3MSP' && (
                      <span className="text-xs text-blue-600 mt-1 inline-block">You made an offer</span>
                    )}
                  </div>
                  <button
                    onClick={() => navigate('/buyer/available')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                  >
                    {batch.buyerMSP === 'Org3MSP' ? 'View Offer' : 'Make Offer'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
