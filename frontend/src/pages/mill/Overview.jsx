import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getBatchesBySeason } from '../../api/batches'
import { getAllSeasons } from '../../api/seasons'
import { Factory, Package, Award, CheckCircle, Clock, TrendingUp, Eye } from 'lucide-react'
import StatCard from '../../components/StatCard'

export default function MillOverview() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [stats, setStats] = useState({
    awaitingProcessing: 0,
    inProcessing: 0,
    gradedCount: 0,
    certifiedCount: 0,
    totalProcessed: 0
  })
  const [recentBatches, setRecentBatches] = useState([])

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
      fetchMillData()
    }
  }, [selectedSeason])

  const fetchMillData = async () => {
    setLoading(true)
    try {
      const response = await getBatchesBySeason(selectedSeason)
      const allBatches = response.data || []
      
      const awaitingProcessing = allBatches.filter(b => b.status === 'CLOSED').length
      const inProcessing = allBatches.filter(b => b.status === 'PROCESSING').length
      const gradedCount = allBatches.filter(b => b.status === 'GRADED').length
      const certifiedCount = allBatches.filter(b => b.status === 'CERTIFIED').length
      
      setStats({
        awaitingProcessing,
        inProcessing,
        gradedCount,
        certifiedCount,
        totalProcessed: inProcessing + gradedCount + certifiedCount
      })
      
      const recent = [...allBatches].reverse().slice(0, 6)
      setRecentBatches(recent)
      
    } catch (error) {
      console.error('Error fetching mill data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString()
  }

  const handleBatchAction = (batch) => {
    if (batch.status === 'CLOSED') {
      navigate(`/mill/processing?batch=${batch.batchID}`)
    } else if (batch.status === 'PROCESSING') {
      navigate(`/mill/processing?batch=${batch.batchID}`)
    } else if (batch.status === 'GRADED') {
      navigate(`/mill/grading?batch=${batch.batchID}`)
    } else {
      navigate(`/mill/batch-history/${batch.batchID}`)
    }
  }

  const getStatusLabel = (status) => {
    switch(status) {
      case 'CLOSED': return 'Start Processing'
      case 'PROCESSING': return 'Continue Processing'
      case 'GRADED': return 'Assign Grade'
      case 'CERTIFIED': return 'View'
      default: return 'View'
    }
  }

  const quickActions = [
    { label: 'Process Batch', icon: Factory, path: '/mill/incoming', color: 'bg-blue-600' },
    { label: 'View Graded', icon: Award, path: '/mill/incoming', color: 'bg-purple-600' },
  ]

  const statsCards = [
    { title: 'Awaiting Processing', value: stats.awaitingProcessing, icon: Clock, color: 'orange' },
    { title: 'In Processing', value: stats.inProcessing, icon: Factory, color: 'blue' },
    { title: 'Graded', value: stats.gradedCount, icon: Award, color: 'purple' },
    { title: 'Certified', value: stats.certifiedCount, icon: CheckCircle, color: 'green' },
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
          <h1 className="text-2xl font-bold text-gray-900">Mill Operator Dashboard</h1>
          <p className="text-gray-500 mt-1">Coffee processing and grading overview</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-all text-center"
          >
            <action.icon className={`w-8 h-8 mx-auto mb-2 text-${action.color.split('-')[1]}-600`} />
            <p className="font-medium">{action.label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {statsCards.map((stat) => (
          <StatCard key={stat.title} title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Batches</h2>
          <button onClick={() => navigate('/mill/incoming')} className="text-sm text-green-600">
            View all →
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3">Batch ID</th>
                <th className="text-left p-3">Total Cherry</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3"></th>
              </tr>
            </thead>
            <tbody>
              {recentBatches.map((batch) => (
                <tr key={batch.batchID} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium">{batch.batchID}</td>
                  <td className="p-3">{batch.totalCherryKg} kg</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      batch.status === 'CLOSED' ? 'bg-gray-100 text-gray-800' :
                      batch.status === 'PROCESSING' ? 'bg-yellow-100 text-yellow-800' :
                      batch.status === 'GRADED' ? 'bg-purple-100 text-purple-800' :
                      batch.status === 'CERTIFIED' ? 'bg-green-100 text-green-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {batch.status}
                    </span>
                  </td>
                  <td className="p-3 text-gray-500">{formatDate(batch.closedAt || batch.openedAt)}</td>
                  <td className="p-3">
                    <button
                      onClick={() => handleBatchAction(batch)}
                      className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                    >
                      {getStatusLabel(batch.status)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
