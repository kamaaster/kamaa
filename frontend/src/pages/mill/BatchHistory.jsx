import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBatchById } from '../../api/batches'
import { getProcessingStages } from '../../api/processing'
import { ArrowLeft, Calendar, Package, CheckCircle, Clock } from 'lucide-react'

export default function BatchHistory() {
  const { batchId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [batch, setBatch] = useState(null)
  const [stages, setStages] = useState([])

  useEffect(() => {
    if (batchId) {
      fetchData()
    }
  }, [batchId])

  const fetchData = async () => {
    try {
      const [batchRes, stagesRes] = await Promise.all([
        getBatchById(batchId),
        getProcessingStages(batchId)
      ])
      setBatch(batchRes.data)
      setStages(stagesRes.data || [])
    } catch (error) {
      console.error('Error fetching batch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDateTime = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleString()
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/mill/overview')} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Batch History</h1>
          <p className="text-gray-500">{batchId}</p>
        </div>
      </div>

      {/* Batch Info */}
      <div className="bg-white rounded-xl border p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Cherry</p>
            <p className="text-xl font-semibold">{batch?.totalCherryKg || 0} kg</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className={`px-2 py-1 rounded-full text-xs font-medium inline-block mt-1 KES {
              batch?.status === 'CERTIFIED' ? 'bg-green-100 text-green-800' :
              batch?.status === 'GRADED' ? 'bg-purple-100 text-purple-800' :
              batch?.status === 'PROCESSING' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {batch?.status}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-500">Opened</p>
            <p className="font-medium">{formatDate(batch?.openedAt)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Closed</p>
            <p className="font-medium">{formatDate(batch?.closedAt) || '—'}</p>
          </div>
        </div>
      </div>

      {/* Grade Information */}
      {(batch?.aaKg > 0 || batch?.abKg > 0 || batch?.cKg > 0) && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Grade Distribution</h2>
          <div className="flex flex-wrap gap-4">
            <div className="bg-green-50 px-4 py-2 rounded-lg">
              <p className="text-sm text-green-600">AA Grade</p>
              <p className="text-xl font-bold text-green-700">{batch?.aaKg || 0} kg</p>
            </div>
            <div className="bg-blue-50 px-4 py-2 rounded-lg">
              <p className="text-sm text-blue-600">AB Grade</p>
              <p className="text-xl font-bold text-blue-700">{batch?.abKg || 0} kg</p>
            </div>
            <div className="bg-yellow-50 px-4 py-2 rounded-lg">
              <p className="text-sm text-yellow-600">C Grade</p>
              <p className="text-xl font-bold text-yellow-700">{batch?.cKg || 0} kg</p>
            </div>
            <div className="bg-red-50 px-4 py-2 rounded-lg">
              <p className="text-sm text-red-600">Defect</p>
              <p className="text-xl font-bold text-red-700">{batch?.defectKg || 0} kg</p>
            </div>
          </div>
          {batch?.certID && (
            <div className="mt-4 pt-3 border-t">
              <p className="text-sm text-gray-500">Certificate ID</p>
              <p className="font-mono text-green-600">{batch.certID}</p>
            </div>
          )}
        </div>
      )}

      {/* Processing Stages Timeline */}
      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-lg font-semibold mb-4">Processing Timeline</h2>
        {stages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No processing stages recorded yet</p>
        ) : (
          <div className="space-y-4">
            {stages.map((stage, idx) => (
              <div key={idx} className="relative pl-6 pb-4 border-l-2 border-green-300 last:pb-0">
                <div className="absolute left-[-6px] top-0 w-3 h-3 rounded-full bg-green-600"></div>
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">{stage.stage}</p>
                    <p className="text-sm text-gray-500">{formatDateTime(stage.timestamp)}</p>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span>{stage.inputKg} kg → {stage.outputKg} kg</span>
                  </div>
                </div>
                {stage.stage === 'SORTING' && stage.aaKg && (
                  <div className="mt-2 text-xs flex gap-2">
                    <span className="text-green-600">AA: {stage.aaKg}kg</span>
                    <span className="text-blue-600">AB: {stage.abKg}kg</span>
                    <span className="text-yellow-600">C: {stage.cKg}kg</span>
                    <span className="text-red-600">Defect: {stage.defectKg}kg</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
