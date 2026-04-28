import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getBatchById } from '../../api/batches'
import { getDeliveriesByBatch } from '../../api/deliveries'
import { getProcessingStages } from '../../api/processing'
import { 
  ArrowLeft, Package, Truck, CheckCircle, Clock, Factory, 
  Award, DollarSign, Coffee, Users, Leaf, Calendar, TrendingUp 
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'

export default function TrackBatch() {
  const { batchId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [batch, setBatch] = useState(null)
  const [deliveries, setDeliveries] = useState([])
  const [stages, setStages] = useState([])
  const [totalFarmers, setTotalFarmers] = useState(0)

  const farmerId = user?.farmerId || 'F-001'

  useEffect(() => {
    if (batchId) {
      fetchData()
    }
  }, [batchId])

  const fetchData = async () => {
    try {
      const [batchRes, deliveriesRes, stagesRes] = await Promise.all([
        getBatchById(batchId),
        getDeliveriesByBatch(batchId),
        getProcessingStages(batchId)
      ])
      
      setBatch(batchRes.data)
      setDeliveries(deliveriesRes.data || [])
      setStages(stagesRes.data || [])
      
      const uniqueFarmers = new Set(deliveriesRes.data?.map(d => d.farmerID) || [])
      setTotalFarmers(uniqueFarmers.size)
    } catch (error) {
      console.error('Error fetching batch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return null
    const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp
    if (isNaN(ts)) return null
    const date = new Date(ts * 1000)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatShortDate = (timestamp) => {
    if (!timestamp) return null
    const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp
    if (isNaN(ts)) return null
    const date = new Date(ts * 1000)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  const totalBatchKg = batch?.totalCherryKg || 0
  const farmerContribution = deliveries
    .filter(d => d.farmerID === farmerId)
    .reduce((sum, d) => sum + (d.kg || 0), 0)
  const farmerSharePercent = totalBatchKg > 0 ? ((farmerContribution / totalBatchKg) * 100).toFixed(1) : 0

  const isStageComplete = (stageName) => {
    return stages.some(s => s.stage === stageName)
  }

  const getStageWeight = (stageName) => {
    const stage = stages.find(s => s.stage === stageName)
    if (stage) {
      return `${stage.inputKg} → ${stage.outputKg} kg`
    }
    return null
  }

  const processingStages = ['PULPING', 'DRYING', 'HULLING', 'SORTING']
  const completedCount = processingStages.filter(s => isStageComplete(s)).length
  const progressPercent = (completedCount / processingStages.length) * 100

  // Get only farmer's own delivery
  const myDelivery = deliveries.find(d => d.farmerID === farmerId)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Batch Journey</h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={batch?.status || 'UNKNOWN'} />
            <span className="text-sm text-gray-500 font-mono">{batchId}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards - Larger */}
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <Users className="w-7 h-7 opacity-80" />
            <span className="text-3xl font-bold">{totalFarmers}</span>
          </div>
          <p className="text-sm opacity-90 font-medium">Farmers</p>
          <p className="text-xs opacity-70 mt-1">in this batch</p>
        </div>
        <div className="bg-gradient-to-r from-green-700 to-green-800 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-7 h-7 opacity-80" />
            <span className="text-3xl font-bold">{farmerSharePercent}%</span>
          </div>
          <p className="text-sm opacity-90 font-medium">Your Share</p>
          <p className="text-xs opacity-70 mt-1">{farmerContribution} / {totalBatchKg} kg</p>
        </div>
      </div>

      {/* Vertical Timeline - Larger */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-green-200"></div>

        {/* Step 1: Batch Opened */}
        <div className="relative flex gap-5 pb-10">
          <div className="z-10 w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-md">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-gray-900">Batch Opened</h3>
              <span className="text-sm text-gray-400">{formatDate(batch?.openedAt)}</span>
            </div>
            <p className="text-gray-600">Batch was opened for cherry deliveries at the collection point.</p>
          </div>
        </div>

        {/* Step 2: Deliveries - Only show farmer's own delivery */}
        {myDelivery && (
          <div className="relative flex gap-5 pb-10">
            <div className="z-10 w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shadow-md">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900">Your Cherry Delivery</h3>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">{totalBatchKg} kg total</span>
              </div>
              <div className="bg-green-50 rounded-xl p-5">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-base font-medium text-green-700">You delivered</span>
                  <span className="text-2xl font-bold text-green-800">{farmerContribution} kg</span>
                </div>
                <div className="w-full bg-green-200 rounded-full h-2.5 mb-3">
                  <div 
                    className="bg-green-600 h-2.5 rounded-full"
                    style={{ width: `${farmerSharePercent}%` }}
                  />
                </div>
                <p className="text-sm text-green-700">{farmerSharePercent}% of this batch</p>
                <p className="text-xs text-green-600 mt-3">Delivered on {formatShortDate(myDelivery.timestamp)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Batch Closed */}
        {batch?.closedAt && (
          <div className="relative flex gap-5 pb-10">
            <div className="z-10 w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center shadow-md">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">Batch Closed</h3>
                <span className="text-sm text-gray-400">{formatDate(batch?.closedAt)}</span>
              </div>
              <p className="text-gray-600">Batch closed. No more deliveries accepted. Ready for milling.</p>
            </div>
          </div>
        )}

        {/* Step 4: Processing Stages */}
        <div className="relative flex gap-5 pb-10">
          <div className="z-10 w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center shadow-md">
            <Factory className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Mill Processing</h3>
              <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">{completedCount}/4 Complete</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-5">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="space-y-4">
              {processingStages.map((stageName) => {
                const completed = isStageComplete(stageName)
                const weightInfo = getStageWeight(stageName)
                
                return (
                  <div key={stageName} className="flex items-center justify-between py-3 border-l-3 border-green-200 pl-4">
                    <div>
                      <div className="flex items-center gap-3">
                        {completed ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                        )}
                        <p className="text-base font-medium text-gray-800">{stageName}</p>
                      </div>
                      {weightInfo && <p className="text-sm text-gray-500 mt-1 ml-9">{weightInfo}</p>}
                    </div>
                    {completed && <span className="text-sm text-green-600 font-medium mr-2">Done</span>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Step 5: Grading */}
        {(batch?.aaKg > 0 || batch?.abKg > 0 || batch?.cKg > 0) && (
          <div className="relative flex gap-5 pb-10">
            <div className="z-10 w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center shadow-md">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Grading & Certification</h3>
              </div>
              <div className="flex flex-wrap gap-3 mb-4">
                {(batch?.aaKg || 0) > 0 && (
                  <div className="bg-green-100 px-4 py-2 rounded-xl">
                    <span className="text-green-700 font-medium">AA</span>
                    <span className="ml-2 text-green-800 font-bold">{batch.aaKg} kg</span>
                  </div>
                )}
                {(batch?.abKg || 0) > 0 && (
                  <div className="bg-blue-100 px-4 py-2 rounded-xl">
                    <span className="text-blue-700 font-medium">AB</span>
                    <span className="ml-2 text-blue-800 font-bold">{batch.abKg} kg</span>
                  </div>
                )}
                {(batch?.cKg || 0) > 0 && (
                  <div className="bg-yellow-100 px-4 py-2 rounded-xl">
                    <span className="text-yellow-700 font-medium">C</span>
                    <span className="ml-2 text-yellow-800 font-bold">{batch.cKg} kg</span>
                  </div>
                )}
              </div>
              {batch?.certID && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-sm text-gray-500">Certificate ID</p>
                  <p className="text-base font-mono text-green-600">{batch.certID}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 6: Sold */}
        {batch?.status === 'PURCHASED' && (
          <div className="relative flex gap-5">
            <div className="z-10 w-12 h-12 rounded-full bg-green-600 flex items-center justify-center shadow-md">
              <Coffee className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 bg-green-50 rounded-xl border border-green-200 p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-green-800">Sold to Buyer</h3>
                <span className="text-sm text-green-600 bg-green-100 px-3 py-1 rounded-full">Completed ✓</span>
              </div>
              <p className="text-green-700">Purchase complete. Your earnings are being processed for settlement.</p>
            </div>
          </div>
        )}
      </div>

      {/* Info Note - Larger */}
      <div className="bg-green-50 rounded-xl p-5 border border-green-100">
        <div className="flex items-start gap-3">
          <Leaf className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-base font-semibold text-green-800">Track Your Impact</p>
            <p className="text-sm text-green-600 mt-1">
              Your coffee journey from farm to cup. Every step is recorded on the blockchain for full transparency.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
