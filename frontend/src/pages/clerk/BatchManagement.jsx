import { useState, useEffect } from 'react'
import { getBatchesBySeason, openBatch, closeBatch } from '../../api/batches'
import { getAllSeasons } from '../../api/seasons'
import { Package, Plus, XCircle, Calendar, Clock, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BatchManagement() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [batches, setBatches] = useState([])
  const [showModal, setShowModal] = useState(false)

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
      fetchBatches()
    }
  }, [selectedSeason])

  const fetchBatches = async () => {
    try {
      const response = await getBatchesBySeason(selectedSeason)
      setBatches(response.data || [])
    } catch (error) {
      console.error('Error fetching batches:', error)
      setBatches([])
    }
  }

  const handleOpenBatch = async () => {
    if (!selectedSeason) {
      toast.error('No season selected')
      return
    }
    try {
      await openBatch({ seasonID: selectedSeason })
      toast.success('New batch opened successfully')
      setShowModal(false)
      fetchBatches()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to open batch')
    }
  }

  const handleCloseBatch = async (batchId) => {
    if (confirm('Close this batch? No more deliveries can be recorded.')) {
      try {
        await closeBatch(batchId)
        toast.success(`Batch KES {batchId} closed`)
        fetchBatches()
      } catch (error) {
        toast.error('Failed to close batch')
      }
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getStatusConfig = (status) => {
    const configs = {
      'OPEN': { color: 'blue', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: Clock },
      'CLOSED': { color: 'gray', bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', icon: CheckCircle },
      'PROCESSING': { color: 'yellow', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', icon: CheckCircle },
      'GRADED': { color: 'purple', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: CheckCircle },
      'CERTIFIED': { color: 'green', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: CheckCircle },
      'PURCHASED': { color: 'coffee', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: Package }
    }
    return configs[status] || configs['OPEN']
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Batch Management</h1>
          <p className="text-gray-500 mt-1">Manage coffee batches from opening to close</p>
        </div>
        <div className="flex gap-3">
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
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Open New Batch
          </button>
        </div>
      </div>

      {seasons.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Seasons Found</h3>
          <p className="text-gray-500 mt-1">Please create a season first</p>
        </div>
      ) : batches.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Batches Found</h3>
          <p className="text-gray-500 mt-1">Click "Open New Batch" to start the first batch of Season {selectedSeason}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {batches.map((batch) => {
            const statusConfig = getStatusConfig(batch.status)
            const StatusIcon = statusConfig.icon
            return (
              <div key={batch.batchID} className={`bg-white rounded-xl shadow-sm border KES {statusConfig.border} overflow-hidden hover:shadow-md transition-shadow`}>
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h2 className="text-xl font-bold text-gray-900">{batch.batchID}</h2>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium KES {statusConfig.bg} KES {statusConfig.text} flex items-center gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {batch.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Cherry</p>
                          <p className="text-xl font-semibold text-gray-900">{batch.totalCherryKg?.toLocaleString() || 0} <span className="text-sm font-normal text-gray-500">kg</span></p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Open Date</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            <p className="text-sm font-medium text-gray-700">{formatDate(batch.openedAt)}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Close Date</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <p className="text-sm font-medium text-gray-700">{formatDate(batch.closedAt) || '—'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {batch.status === 'OPEN' && (
                      <button
                        onClick={() => handleCloseBatch(batch.batchID)}
                        className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        Close Batch
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Open Batch Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Open New Batch</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              A new batch will be created for <span className="font-medium text-gray-900">Season {selectedSeason}</span>
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleOpenBatch} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                Open Batch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
