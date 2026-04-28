import { useState, useEffect } from 'react'
import { getBatchesBySeason } from '../../api/batches'
import { getTodayDeliveries } from '../../api/deliveries'
import { getAllSeasons } from '../../api/seasons'
import { getAllFarmers } from '../../api/farmers'
import { Package, Users, Truck, TrendingUp, Calendar, Clock, CheckCircle, XCircle, Factory, Award } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StatCard from '../../components/StatCard'

export default function ClerkOverview() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [stats, setStats] = useState({
    todayKg: 0,
    activeBatches: 0,
    seasonTotalKg: 0,
    totalFarmers: 0,
    totalBatches: 0,
    openBatches: 0,
    closedBatches: 0,
    processingBatches: 0,
    gradedBatches: 0,
    certifiedBatches: 0,
    purchasedBatches: 0
  })
  const [recentDeliveries, setRecentDeliveries] = useState([])

  useEffect(() => {
    fetchSeasons()
    fetchTotalFarmers()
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

  const fetchTotalFarmers = async () => {
    try {
      const response = await getAllFarmers()
      const farmers = response.data || []
      setStats(prev => ({ ...prev, totalFarmers: farmers.length }))
    } catch (error) {
      console.error('Error fetching farmers:', error)
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchDashboardData()
    }
  }, [selectedSeason])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const batchesRes = await getBatchesBySeason(selectedSeason)
      const allBatches = batchesRes.data || []
      
      const openBatches = allBatches.filter(b => b.status === 'OPEN').length
      const closedBatches = allBatches.filter(b => b.status === 'CLOSED').length
      const processingBatches = allBatches.filter(b => b.status === 'PROCESSING').length
      const gradedBatches = allBatches.filter(b => b.status === 'GRADED').length
      const certifiedBatches = allBatches.filter(b => b.status === 'CERTIFIED').length
      const purchasedBatches = allBatches.filter(b => b.status === 'PURCHASED').length
      const seasonTotalKg = allBatches.reduce((sum, b) => sum + (b.totalCherryKg || 0), 0)
      
      let todayKg = 0
      let recentDeliveriesData = []
      try {
        const openBatch = allBatches.find(b => b.status === 'OPEN')
        if (openBatch) {
          const todayRes = await getTodayDeliveries(openBatch.batchID)
          todayKg = todayRes.data?.reduce((sum, d) => sum + (d.kg || 0), 0) || 0
          recentDeliveriesData = (todayRes.data || []).slice(-5).reverse()
        }
      } catch (e) {
        console.error('Error fetching deliveries:', e)
      }
      
      setStats(prev => ({
        ...prev,
        todayKg: todayKg,
        activeBatches: openBatches,
        seasonTotalKg: seasonTotalKg,
        totalBatches: allBatches.length,
        openBatches: openBatches,
        closedBatches: closedBatches,
        processingBatches: processingBatches,
        gradedBatches: gradedBatches,
        certifiedBatches: certifiedBatches,
        purchasedBatches: purchasedBatches
      }))
      
      setRecentDeliveries(recentDeliveriesData)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    { label: 'Record Delivery', icon: Truck, path: '/clerk/deliveries', color: 'bg-blue-600' },
    { label: 'Open New Batch', icon: Package, path: '/clerk/batches', color: 'bg-green-600' },
    { label: 'Register Farmer', icon: Users, path: '/clerk/farmers', color: 'bg-green-600' },
    { label: 'Post Schedule', icon: Calendar, path: '/clerk/schedule', color: 'bg-purple-600' },
  ]

  const pipelineItems = [
    { label: 'OPEN', count: stats.openBatches, icon: Package, color: 'blue' },
    { label: 'CLOSED', count: stats.closedBatches, icon: CheckCircle, color: 'gray' },
    { label: 'PROCESSING', count: stats.processingBatches, icon: Factory, color: 'yellow' },
    { label: 'GRADED', count: stats.gradedBatches, icon: Award, color: 'purple' },
    { label: 'CERTIFIED', count: stats.certifiedBatches, icon: CheckCircle, color: 'green' },
    { label: 'PURCHASED', count: stats.purchasedBatches, icon: Package, color: 'coffee' },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coop Clerk Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of cooperative operations</p>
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all text-center"
          >
            <action.icon className={`w-8 h-8 mx-auto mb-2 text-${action.color.split('-')[1]}-600`} />
            <p className="font-medium text-gray-900">{action.label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <StatCard title="Today's Collection" value={`${stats.todayKg.toLocaleString()} kg`} icon={Truck} color="orange" />
        <StatCard title="Active Batches" value={stats.activeBatches} icon={Package} color="blue" />
        <StatCard title="Total Batches" value={stats.totalBatches} icon={TrendingUp} color="green" />
        <StatCard title="Season Total" value={`${stats.seasonTotalKg.toLocaleString()} kg`} icon={Package} color="coffee" />
        <StatCard title="Total Farmers" value={stats.totalFarmers} icon={Users} color="purple" />
      </div>

      {/* Batch Pipeline */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Batch Pipeline Status</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {pipelineItems.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="text-center p-3 bg-gray-50 rounded-lg">
                <Icon className={`w-6 h-6 mx-auto mb-2 text-${item.color}-500`} />
                <p className="text-2xl font-bold">{item.count}</p>
                <p className="text-xs text-gray-600">{item.label}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Deliveries */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Deliveries</h2>
        </div>
        {recentDeliveries.length === 0 ? (
          <div className="p-10 text-center">
            <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No deliveries recorded today</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentDeliveries.map((delivery, idx) => (
              <div key={idx} className="p-4 flex justify-between items-center hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{delivery.farmerID}</p>
                  <p className="text-sm text-gray-500">Batch: {delivery.batchID}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{delivery.kg} kg</p>
                  <p className="text-xs text-gray-400">{new Date(delivery.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
            <div className="p-4 text-center">
              <button
                onClick={() => navigate('/clerk/deliveries')}
                className="text-green-600 hover:text-green-700 text-sm"
              >
                View All Deliveries →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
