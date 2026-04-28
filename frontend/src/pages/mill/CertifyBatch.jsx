import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBatchById } from '../../api/batches'
import { certifyBatch } from '../../api/grading'
import { ArrowLeft, Award, CheckCircle, Package } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CertifyBatch() {
  const { batchId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [batch, setBatch] = useState(null)
  const [certID, setCertID] = useState('')

  useEffect(() => {
    if (batchId) {
      fetchBatch()
    }
  }, [batchId])

  const fetchBatch = async () => {
    try {
      const response = await getBatchById(batchId)
      setBatch(response.data)
    } catch (error) {
      console.error('Error fetching batch:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCertify = async () => {
    try {
      await certifyBatch({ 
        batchID: batchId, 
        certID: certID || `CERT-KES {Date.now()}`
      })
      toast.success(`Batch KES {batchId} certified for sale`)
      navigate('/mill/overview')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to certify batch')
    }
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
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/mill/overview')} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Certify Batch</h1>
          <p className="text-gray-500">Issue certificate for processed coffee</p>
        </div>
      </div>

      {/* Batch Info Card */}
      <div className="bg-white rounded-xl border p-6">
        <div className="flex items-center gap-3 mb-4">
          <Package className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold">{batchId}</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Total Cherry</p>
            <p className="font-semibold">{batch?.totalCherryKg || 0} kg</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Closed Date</p>
            <p className="font-semibold">{formatDate(batch?.closedAt)}</p>
          </div>
        </div>

        {/* Grade Summary */}
        <div className="bg-purple-50 rounded-lg p-4 mb-6">
          <p className="text-sm font-medium text-purple-700 mb-3">Grades from Sorting:</p>
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-green-600">AA</p>
              <p className="text-lg font-bold text-green-700">{batch?.aaKg || 0} kg</p>
            </div>
            <div>
              <p className="text-xs text-blue-600">AB</p>
              <p className="text-lg font-bold text-blue-700">{batch?.abKg || 0} kg</p>
            </div>
            <div>
              <p className="text-xs text-yellow-600">C</p>
              <p className="text-lg font-bold text-yellow-700">{batch?.cKg || 0} kg</p>
            </div>
            <div>
              <p className="text-xs text-red-600">Defect</p>
              <p className="text-lg font-bold text-red-700">{batch?.defectKg || 0} kg</p>
            </div>
          </div>
        </div>

        {/* Certificate Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Certificate ID (Optional)</label>
          <input
            type="text"
            value={certID}
            onChange={(e) => setCertID(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
            placeholder="Auto-generated if blank"
          />
          <p className="text-xs text-gray-500 mt-1">Leave blank to auto-generate a certificate ID</p>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => navigate('/mill/overview')} className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleCertify} className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2">
            <Award className="w-4 h-4" />
            Issue Certificate
          </button>
        </div>
      </div>
    </div>
  )
}
