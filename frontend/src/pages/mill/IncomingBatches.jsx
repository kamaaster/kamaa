import { useState, useEffect } from 'react'
import { getBatchesBySeason } from '../../api/batches'
import { getAllSeasons } from '../../api/seasons'
import { Package, ArrowRight, Calendar, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function IncomingBatches() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [batches, setBatches] = useState([])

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
      const allBatches = response.data || []
      // Show CLOSED batches (ready for processing)
      const closed = allBatches.filter(b => b.status === 'CLOSED')
      setBatches(closed)
    } catch (error) {
      console.error('Error fetching batches:', error)
      setBatches([])
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString()
  }

  const handleStartProcessing = (batchId) => {
    navigate(`/mill/processing?batch=${batchId}`)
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
          <h1 className="text-2xl font-bold text-gray-900">Incoming Batches</h1>
          <p className="text-gray-500 mt-1">Ready for processing</p>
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

      {batches.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Incoming Batches</h3>
          <p className="text-gray-500">No closed batches available for processing in season {selectedSeason}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {batches.map((batch) => (
            <div key={batch.batchID} className="bg-white rounded-xl shadow-sm border p-5 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{batch.batchID}</h2>
                  <div className="flex gap-4 mt-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      <span>{batch.totalCherryKg} kg</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Closed: {formatDate(batch.closedAt)}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleStartProcessing(batch.batchID)}
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2"
                >
                  Start Processing
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
