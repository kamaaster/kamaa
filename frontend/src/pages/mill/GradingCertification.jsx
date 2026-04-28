import { useState, useEffect } from 'react'
import { getBatchesBySeason } from '../../api/batches'
import { assignGrade, certifyBatch } from '../../api/grading'
import { getAllSeasons } from '../../api/seasons'
import { Award, CheckCircle, Package } from 'lucide-react'
import toast from 'react-hot-toast'

export default function GradingCertification() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [certID, setCertID] = useState('')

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
      const processed = allBatches.filter(b => b.status === 'PROCESSING')
      setBatches(processed)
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

  const handleCertify = async (batch) => {
    try {
      await certifyBatch({ 
        batchID: batch.batchID, 
        certID: certID || `CERT-KES {Date.now()}`
      })
      toast.success(`Batch KES {batch.batchID} certified for sale`)
      setSelectedBatch(null)
      setCertID('')
      fetchBatches()
    } catch (error) {
      toast.error('Failed to certify batch')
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
          <h1 className="text-2xl font-bold text-gray-900">Batch Certification</h1>
          <p className="text-gray-500">Issue certificates for processed batches</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border rounded-lg"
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
          <h3 className="text-lg font-medium text-gray-900">No Batches Ready</h3>
          <p className="text-gray-500">Complete sorting on the processing floor first</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {batches.map((batch) => (
            <div key={batch.batchID} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">{batch.batchID}</h2>
                  <p className="text-sm text-gray-500 mt-1">Total Cherry: {batch.totalCherryKg} kg | Closed: {formatDate(batch.closedAt)}</p>
                </div>
                <button
                  onClick={() => setSelectedBatch(batch)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                  Issue Certificate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-2">Issue Certificate</h2>
            <p className="text-gray-500 mb-4">Batch: {selectedBatch.batchID}</p>

            <div>
              <label className="block text-sm font-medium mb-1">Certificate ID (Optional)</label>
              <input
                type="text"
                value={certID}
                onChange={(e) => setCertID(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Auto-generated if blank"
              />
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedBatch(null)} className="flex-1 px-4 py-2 border rounded-lg">
                Cancel
              </button>
              <button onClick={() => handleCertify(selectedBatch)} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg">
                Issue Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
