import { useState, useEffect } from 'react'
import { getAllSeasons, startSeason, closeSeason } from '../../api/seasons'
import { Plus, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SeasonManagement() {
  const [seasons, setSeasons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newSeason, setNewSeason] = useState({ seasonID: '', startDate: '' })

  useEffect(() => {
    fetchSeasons()
  }, [])

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      setSeasons(response.data || [])
    } catch (error) {
      console.error('Error fetching seasons:', error)
      setSeasons([])
    } finally {
      setLoading(false)
    }
  }

  const handleStartSeason = async () => {
    if (!newSeason.seasonID || !newSeason.startDate) {
      toast.error('Please enter both Season ID and Start Date')
      return
    }
    
    try {
      await startSeason({ seasonID: newSeason.seasonID, startDate: newSeason.startDate })
      toast.success(`Season ${newSeason.seasonID} started successfully`)
      setShowModal(false)
      setNewSeason({ seasonID: '', startDate: '' })
      fetchSeasons()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start season')
    }
  }

  const handleCloseSeason = async (seasonId) => {
    if (confirm(`Close season ${seasonId}? This will trigger settlement for all farmers. This action cannot be undone.`)) {
      try {
        await closeSeason({ 
          seasonID: seasonId, 
          endDate: new Date().toISOString().split('T')[0] 
        })
        toast.success(`Season ${seasonId} closed and settlements processed`)
        fetchSeasons()
      } catch (error) {
        toast.error('Failed to close season')
      }
    }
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Season Management</h1>
          <p className="text-gray-500 mt-1">Manage coffee production seasons</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="w-4 h-4" />
          Start New Season
        </button>
      </div>

      {seasons.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Seasons Found</h3>
          <p className="text-gray-500 mt-1">Click "Start New Season" to begin</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {seasons.map((season) => (
            <div key={season.seasonID || season.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-semibold text-gray-900">{season.seasonID || season.id}</h2>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      season.status === 'OPEN' || season.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {season.status || 'ACTIVE'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-500">Start Date</p>
                      <p className="font-medium">{season.startDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">End Date</p>
                      <p className="font-medium">{season.endDate || 'Ongoing'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Cherry</p>
                      <p className="font-semibold">{season.totalCherryKg?.toLocaleString() || 0} kg</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Batches</p>
                      <p className="font-semibold">{season.totalBatches || 0}</p>
                    </div>
                  </div>
                </div>
                {(season.status === 'OPEN' || season.status === 'ACTIVE') && (
                  <button
                    onClick={() => handleCloseSeason(season.seasonID || season.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Close Season
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Start Season Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Start New Season</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Season ID</label>
                <input
                  type="text"
                  value={newSeason.seasonID}
                  onChange={(e) => setNewSeason({ ...newSeason, seasonID: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Start Date</label>
                <input
                  type="date"
                  value={newSeason.startDate}
                  onChange={(e) => setNewSeason({ ...newSeason, startDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button onClick={handleStartSeason} className="px-4 py-2 bg-green-600 text-white rounded-lg">Start Season</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
