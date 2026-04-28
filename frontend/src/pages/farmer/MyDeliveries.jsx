import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getDeliveriesByFarmer } from '../../api/deliveries'
import { getAllSeasons } from '../../api/seasons'
import { Package, Calendar, TrendingUp, ChevronDown, ChevronUp, Truck, Clock, Hash, User, Tag } from 'lucide-react'

export default function MyDeliveries() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [allSeasons, setAllSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [deliveries, setDeliveries] = useState([])
  const [totalKg, setTotalKg] = useState(0)
  const [expandedMonths, setExpandedMonths] = useState({})

  const farmerId = user?.farmerId || 'F-001'
  const farmerName = user?.farmerName || 'Farmer'

  useEffect(() => {
    fetchSeasons()
  }, [])

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      const seasons = response.data || []
      setAllSeasons(seasons)
      if (seasons.length > 0) {
        // Default to most recent season
        setSelectedSeason(seasons[0].seasonID || seasons[0].id)
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchDeliveries()
    }
  }, [selectedSeason])

  const fetchDeliveries = async () => {
    setLoading(true)
    try {
      const response = await getDeliveriesByFarmer(farmerId, selectedSeason)
      const data = response.data || []
      setDeliveries(data)
      setTotalKg(data.reduce((sum, d) => sum + (d.kg || 0), 0))
      
      // Auto expand current month
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthsToExpand = {}
      data.forEach(delivery => {
        const date = new Date(parseInt(delivery.timestamp) * 1000)
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`
        if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
          monthsToExpand[monthKey] = true
        }
      })
      setExpandedMonths(monthsToExpand)
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '—'
    let ts = timestamp
    if (typeof ts === 'string' && /^\d+$/.test(ts)) {
      ts = parseInt(ts)
    }
    if (typeof ts === 'number') {
      const date = new Date(ts * 1000)
      if (!isNaN(date.getTime())) {
        return date.toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      }
    }
    return '—'
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    let ts = timestamp
    if (typeof ts === 'string' && /^\d+$/.test(ts)) {
      ts = parseInt(ts)
    }
    if (typeof ts === 'number') {
      const date = new Date(ts * 1000)
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      }
    }
    return '—'
  }

  const formatMonth = (year, month) => {
    return new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  const toggleMonth = (monthKey) => {
    setExpandedMonths(prev => ({
      ...prev,
      [monthKey]: !prev[monthKey]
    }))
  }

  // Group deliveries by month with running tally
  const groupedByMonth = deliveries.reduce((groups, delivery) => {
    const date = new Date(parseInt(delivery.timestamp) * 1000)
    const year = date.getFullYear()
    const month = date.getMonth()
    const monthKey = `${year}-${month}`
    
    if (!groups[monthKey]) {
      groups[monthKey] = {
        year,
        month,
        deliveries: [],
        totalKg: 0,
        count: 0
      }
    }
    groups[monthKey].deliveries.push(delivery)
    groups[monthKey].totalKg += delivery.kg || 0
    groups[monthKey].count += 1
    return groups
  }, {})

  // Sort months descending (newest first)
  const sortedMonths = Object.keys(groupedByMonth).sort((a, b) => {
    const [yearA, monthA] = a.split('-').map(Number)
    const [yearB, monthB] = b.split('-').map(Number)
    if (yearA !== yearB) return yearB - yearA
    return monthB - monthA
  })

  // Calculate running tally for each month
  let cumulativeTotal = 0
  const monthsWithRunningTotal = sortedMonths.map(monthKey => {
    const monthData = groupedByMonth[monthKey]
    cumulativeTotal += monthData.totalKg
    return {
      ...monthData,
      monthKey,
      cumulativeTotal
    }
  })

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
          <h1 className="text-2xl font-bold text-gray-900">My Deliveries</h1>
          <p className="text-gray-500 mt-0.5">Track all your cherry deliveries</p>
        </div>
        {allSeasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-green-500 focus:border-green-500 bg-white"
          >
            {allSeasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id} {season.status === 'OPEN' || season.status === 'ACTIVE' ? '(Active)' : season.status === 'CLOSED' ? '(Closed)' : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Farmer Info Card */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm">Farmer</p>
            <p className="text-xl font-bold">{farmerName}</p>
            <p className="text-green-200 text-sm mt-0.5">ID: {farmerId}</p>
          </div>
          <div className="text-right">
            <p className="text-green-100 text-sm">Season {selectedSeason}</p>
            <p className="text-3xl font-bold">{totalKg} kg</p>
            <p className="text-green-200 text-sm">Total delivered</p>
          </div>
        </div>
      </div>

      {/* Monthly View */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" />
          <h2 className="font-semibold text-gray-900 text-lg">Delivery History</h2>
        </div>

        {monthsWithRunningTotal.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Deliveries Yet</h3>
            <p className="text-gray-500 mt-1">Your deliveries for Season {selectedSeason} will appear here</p>
          </div>
        ) : (
          monthsWithRunningTotal.map((monthData) => {
            const isExpanded = expandedMonths[monthData.monthKey]
            const monthName = formatMonth(monthData.year, monthData.month)
            
            return (
              <div key={monthData.monthKey} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                {/* Month Header - Clickable */}
                <button
                  onClick={() => toggleMonth(monthData.monthKey)}
                  className="w-full p-5 flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 text-lg">{monthName}</p>
                      <p className="text-sm text-gray-500">
                        {monthData.count} deliveries • {monthData.totalKg} kg this month
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Running Tally</p>
                      <p className="text-lg font-bold text-green-600">{monthData.cumulativeTotal} kg</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Deliveries List */}
                {isExpanded && (
                  <div className="border-t border-gray-100">
                    <div className="bg-gray-50 px-5 py-2 grid grid-cols-4 gap-2 text-xs font-medium text-gray-500">
                      <div className="flex items-center gap-1"><Hash className="w-3 h-3" /> Delivery ID</div>
                      <div className="flex items-center gap-1"><Tag className="w-3 h-3" /> Batch</div>
                      <div className="flex items-center gap-1"><Package className="w-3 h-3" /> KG</div>
                      <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> Date & Time</div>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {monthData.deliveries.map((delivery, idx) => (
                        <div key={idx} className="px-5 py-3 grid grid-cols-4 gap-2 items-center hover:bg-gray-50 transition-colors">
                          {/* Delivery ID */}
                          <div className="text-sm font-mono text-gray-600 truncate" title={delivery.deliveryID}>
                            {delivery.deliveryID?.slice(0, 20)}...
                          </div>
                          {/* Batch ID */}
                          <div className="text-sm font-medium text-gray-900">
                            {delivery.batchID}
                          </div>
                          {/* KG */}
                          <div className="text-sm font-semibold text-green-600">
                            {delivery.kg} kg
                          </div>
                          {/* Timestamp */}
                          <div className="text-xs text-gray-500">
                            {formatTimestamp(delivery.timestamp)}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Month Summary with Running Tally */}
                    <div className="p-4 bg-green-50 flex justify-between items-center">
                      <div>
                        <span className="text-sm font-medium text-green-700">Month Total</span>
                        <p className="text-xs text-green-600">{monthData.count} deliveries</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">This month: {monthData.totalKg} kg</p>
                        <p className="text-lg font-bold text-green-700">Total to date: {monthData.cumulativeTotal} kg</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Season Total Card */}
      {totalKg > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-white rounded-xl border border-green-200 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-800">Season {selectedSeason} Total</p>
                <p className="text-xs text-green-600">All deliveries combined</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-green-700">{totalKg} kg</p>
          </div>
          <div className="mt-3 w-full bg-green-200 rounded-full h-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalKg / 5000) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-green-600 mt-2">
            {Math.min((totalKg / 5000) * 100, 100).toFixed(0)}% towards estimated season target (5000 kg)
          </p>
        </div>
      )}
    </div>
  )
}
