import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getBatchesByFarmer } from '../../api/deliveries'
import { getBatchById } from '../../api/batches'
import { getAllSeasons } from '../../api/seasons'
import { Eye, Package, TrendingUp, CheckCircle, Clock, Award, ChevronRight, Coffee, Users } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'

export default function MyBatches() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [activeSeason, setActiveSeason] = useState(null)
  const [batches, setBatches] = useState([])

  const farmerId = user?.farmerId || 'F-001'

  useEffect(() => {
    fetchActiveSeason()
  }, [])

  const fetchActiveSeason = async () => {
    try {
      const response = await getAllSeasons()
      const seasons = response.data || []
      const active = seasons.find(s => s.status === 'OPEN' || s.status === 'ACTIVE')
      if (active) {
        setActiveSeason(active.seasonID || active.id)
      }
    } catch (error) {
      console.error('Error fetching active season:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeSeason) {
      fetchBatches()
    }
  }, [activeSeason])

  const fetchBatches = async () => {
    setLoading(true)
    try {
      const response = await getBatchesByFarmer(farmerId)
      const batchIds = response.data || []
      
      const batchDetails = await Promise.all(
        batchIds.map(async (batchId) => {
          try {
            const batchRes = await getBatchById(batchId)
            const batch = batchRes.data
            // Only include batches from active season
            if (batch.seasonID === activeSeason) {
              return batch
            }
            return null
          } catch (e) {
            return null
          }
        })
      )
      
      const validBatches = batchDetails.filter(b => b !== null)
      setBatches(validBatches)
    } catch (error) {
      console.error('Error fetching batches:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'OPEN': return <Clock className="w-5 h-5 text-blue-500" />
      case 'PROCESSING': return <TrendingUp className="w-5 h-5 text-yellow-500" />
      case 'GRADED': return <Award className="w-5 h-5 text-purple-500" />
      case 'CERTIFIED': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'PURCHASED': return <Coffee className="w-5 h-5 text-green-600" />
      default: return <Package className="w-5 h-5 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (!activeSeason) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Batches</h1>
          <p className="text-gray-500 mt-1">Batches you have contributed to</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900">No Active Season</h3>
          <p className="text-gray-500 mt-1">There is no active coffee season at the moment</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Batches</h1>
        <p className="text-gray-500 mt-1">Batches you have contributed to in Season {activeSeason}</p>
      </div>

      {batches.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No Batches Yet</h3>
          <p className="text-gray-500 mt-1">Your contributions for Season {activeSeason} will appear here</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {batches.map((batch) => {
            const statusIcon = getStatusIcon(batch.status)
            
            return (
              <div key={batch.batchID} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                        {statusIcon}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{batch.batchID}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={batch.status} />
                          <span className="text-xs text-gray-400">Opened: {formatDate(batch.openedAt)}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/farmer/track/${batch.batchID}`)}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center gap-2 text-sm"
                    >
                      Track Journey
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Total Cherry</p>
                      <p className="text-xl font-bold text-gray-900">{batch.totalCherryKg?.toLocaleString() || 0} <span className="text-sm font-normal text-gray-500">kg</span></p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Open Date</p>
                      <p className="text-base font-medium text-gray-700">{formatDate(batch.openedAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Close Date</p>
                      <p className="text-base font-medium text-gray-700">{formatDate(batch.closedAt) || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
