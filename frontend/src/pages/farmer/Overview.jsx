import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getDeliveriesByFarmer } from '../../api/deliveries'
import { getFarmerEarningsStatement } from '../../api/settlement'
import { getFarmerById } from '../../api/farmers'
import { getAllSeasons } from '../../api/seasons'
import { getAllSchedules } from '../../api/schedules'
import { Package, TrendingUp, DollarSign, Calendar, Coffee, Truck } from 'lucide-react'
import StatCard from '../../components/StatCard'

export default function FarmerOverview() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [farmerName, setFarmerName] = useState('')
  const [allSeasons, setAllSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [stats, setStats] = useState({
    seasonKg: 0,
    activeBatches: 0,
    grossEarnings: 0,
    outstandingLoans: 0
  })
  const [recentDeliveries, setRecentDeliveries] = useState([])
  const [upcomingSchedules, setUpcomingSchedules] = useState([])

  const farmerId = user?.farmerId || 'F-001'

  useEffect(() => {
    fetchFarmerName()
    fetchSeasons()
  }, [])

  const fetchFarmerName = async () => {
    try {
      const response = await getFarmerById(farmerId)
      setFarmerName(response.data.name)
    } catch (error) {
      console.error('Error fetching farmer name:', error)
      setFarmerName(farmerId)
    }
  }

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      const seasons = response.data || []
      setAllSeasons(seasons)
      const active = seasons.find(s => s.status === 'OPEN' || s.status === 'ACTIVE')
      if (active) {
        const seasonId = active.seasonID || active.id
        setSelectedSeason(seasonId)
        fetchSchedules(seasonId)
      } else if (seasons.length > 0) {
        const seasonId = seasons[0].seasonID || seasons[0].id
        setSelectedSeason(seasonId)
        fetchSchedules(seasonId)
      }
    } catch (error) {
      console.error('Error fetching seasons:', error)
    } finally {
      setLoading(false)
    }
  }

  const isDatePast = (dateString) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const scheduleDate = new Date(dateString)
    return scheduleDate < today
  }

  const isToday = (dateString) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const scheduleDate = new Date(dateString)
    return scheduleDate.getTime() === today.getTime()
  }

  const fetchSchedules = async (seasonId) => {
    try {
      const response = await getAllSchedules(seasonId)
      const allSchedules = response.data || []
      
      // Flatten dates and filter ONLY upcoming (not past)
      const upcoming = []
      allSchedules.forEach(schedule => {
        if (schedule.dates && Array.isArray(schedule.dates)) {
          schedule.dates.forEach(dateStr => {
            if (!isDatePast(dateStr)) {
              upcoming.push({
                date: dateStr,
                time: schedule.time,
                isToday: isToday(dateStr)
              })
            }
          })
        }
      })
      upcoming.sort((a, b) => new Date(a.date) - new Date(b.date))
      setUpcomingSchedules(upcoming.slice(0, 5))
    } catch (error) {
      console.error('Error fetching schedules:', error)
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchData()
    }
  }, [selectedSeason])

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
    const date = new Date(ts)
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }
    return '—'
  }

  const formatScheduleDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const deliveriesRes = await getDeliveriesByFarmer(farmerId, selectedSeason)
      const deliveries = deliveriesRes.data || []
      
      const totalKg = deliveries.reduce((sum, d) => sum + (d.kg || 0), 0)
      
      const earningsRes = await getFarmerEarningsStatement(farmerId, selectedSeason)
      const earnings = earningsRes.data || { grossEarnings: 0, totalLoans: 0 }
      
      setStats({
        seasonKg: totalKg,
        activeBatches: [...new Set(deliveries.map(d => d.batchID))].length,
        grossEarnings: earnings.grossEarnings || 0,
        outstandingLoans: earnings.totalLoans || 0
      })
      
      const formattedDeliveries = deliveries.slice(-5).reverse().map(delivery => ({
        ...delivery,
        formattedDate: formatDate(delivery.timestamp)
      }))
      setRecentDeliveries(formattedDeliveries)
      
    } catch (error) {
      console.error('Error fetching farmer data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSeasonStatus = (seasonId) => {
    const season = allSeasons.find(s => (s.seasonID || s.id) === seasonId)
    return season?.status
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  const isActiveSeason = getSeasonStatus(selectedSeason) === 'OPEN' || getSeasonStatus(selectedSeason) === 'ACTIVE'

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-700 to-green-900 rounded-2xl p-6 text-white">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <Coffee className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-bold">Welcome Back, {farmerName}!</h1>
              <p className="text-green-100 mt-1">Farmer ID: {farmerId}</p>
            </div>
          </div>
          {allSeasons.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => {
                setSelectedSeason(e.target.value)
                fetchSchedules(e.target.value)
              }}
              className="px-3 py-1.5 bg-white/20 rounded-lg text-white text-sm focus:outline-none"
            >
              {allSeasons.map(season => (
                <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                  Season {season.seasonID || season.id} {season.status === 'OPEN' || season.status === 'ACTIVE' ? '(Active)' : season.status === 'CLOSED' ? '(Closed)' : ''}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Season Total KG" value={`${stats.seasonKg.toLocaleString()} kg`} icon={Package} color="green" />
        <StatCard title="Active Batches" value={stats.activeBatches} icon={TrendingUp} color="blue" />
        <StatCard title="Gross Earnings" value={`KES ${stats.grossEarnings.toLocaleString()}`} icon={DollarSign} color="coffee" />
        <StatCard title="Outstanding Loans" value={`KES ${stats.outstandingLoans.toLocaleString()}`} icon={Calendar} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Recent Deliveries</h2>
            <p className="text-xs text-gray-400">Last 5 deliveries</p>
          </div>
          {recentDeliveries.length === 0 ? (
            <div className="p-10 text-center">
              <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No deliveries recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentDeliveries.map((delivery, idx) => (
                <div key={idx} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{delivery.batchID}</p>
                    <p className="text-sm text-gray-500">{delivery.formattedDate}</p>
                  </div>
                  <p className="font-semibold text-green-600">{delivery.kg} kg</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Collection Schedules - Only shows future dates */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Collection Dates</h2>
            <p className="text-xs text-gray-400">Plan your deliveries</p>
          </div>
          {upcomingSchedules.length === 0 ? (
            <div className="p-10 text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No upcoming collection dates</p>
              <p className="text-xs text-gray-400 mt-1">Past dates are automatically hidden</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {upcomingSchedules.map((schedule, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{formatScheduleDate(schedule.date)}</p>
                      <p className="text-sm text-gray-500">⏰ {schedule.time}</p>
                    </div>
                  </div>
                  {schedule.isToday && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Today</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`p-4 rounded-xl ${isActiveSeason ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
        <p className={`text-sm font-medium ${isActiveSeason ? 'text-green-700' : 'text-gray-700'}`}>
          Season {selectedSeason} is {isActiveSeason ? 'ACTIVE' : 'CLOSED'}
        </p>
        {!isActiveSeason && (
          <p className="text-xs text-gray-500 mt-1">
            This season has ended. View your final settlement in the Earnings page.
          </p>
        )}
        {isActiveSeason && upcomingSchedules.length > 0 && (
          <p className="text-xs text-green-600 mt-1">
            Next collection: {formatScheduleDate(upcomingSchedules[0].date)} at {upcomingSchedules[0].time}
          </p>
        )}
      </div>
    </div>
  )
}
