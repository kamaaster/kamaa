import { useState } from 'react'
import { getHistoryForBatch } from '../../api/audit'
import { Search, Copy, Check, Package, Factory, Award, Clock, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MillAuditLog() {
  const [loading, setLoading] = useState(false)
  const [batchId, setBatchId] = useState('')
  const [records, setRecords] = useState([])
  const [copiedId, setCopiedId] = useState(null)

  const handleSearch = async () => {
    if (!batchId) {
      toast.error('Please enter a batch ID')
      return
    }
    
    setLoading(true)
    try {
      const response = await getHistoryForBatch(batchId)
      const data = response.data || []
      
      // Track seen statuses to deduplicate
      const seenStatuses = new Set()
      
      const formattedData = data
        .map(item => {
          let parsedValue = {}
          try {
            parsedValue = JSON.parse(item.value)
          } catch (e) {
            parsedValue = item
          }
          
          // Parse timestamp correctly
          let timestamp = item.timestamp
          let date = null
          if (timestamp) {
            let ts = parseInt(timestamp)
            // If it looks like a Unix timestamp (10 digits or less)
            if (ts.toString().length <= 10) {
              ts = ts * 1000
            }
            date = new Date(ts)
          }
          
          let type = 'update'
          let title = 'Transaction'
          let description = ''
          let icon = <Clock className="w-5 h-5" />
          let bgColor = 'bg-gray-50'
          let borderColor = 'border-gray-200'
          let iconBg = 'bg-gray-100'
          let iconColor = 'text-gray-600'
          let statusKey = ''
          
          if (parsedValue.stage) {
            statusKey = `stage_KES {parsedValue.stage}`
            type = 'processing'
            title = parsedValue.stage
            description = `KES {parsedValue.inputKg} kg → KES {parsedValue.outputKg} kg`
            icon = <Factory className="w-5 h-5" />
            bgColor = 'bg-blue-50'
            borderColor = 'border-blue-200'
            iconBg = 'bg-blue-100'
            iconColor = 'text-blue-600'
            if (parsedValue.stage === 'SORTING' && parsedValue.aaKg) {
              description += ` | AA:KES {parsedValue.aaKg} AB:KES {parsedValue.abKg} C:KES {parsedValue.cKg}`
            }
          } else if (parsedValue.status === 'OPEN') {
            statusKey = 'open'
            type = 'open'
            title = 'Batch Opened'
            description = `Batch KES {parsedValue.batchID} was opened for deliveries`
            icon = <Package className="w-5 h-5" />
            bgColor = 'bg-green-50'
            borderColor = 'border-green-200'
            iconBg = 'bg-green-100'
            iconColor = 'text-green-600'
          } else if (parsedValue.status === 'CLOSED') {
            statusKey = 'closed'
            type = 'closed'
            title = 'Batch Closed'
            description = `Batch closed with KES {parsedValue.totalCherryKg} kg total cherries`
            icon = <Check className="w-5 h-5" />
            bgColor = 'bg-gray-50'
            borderColor = 'border-gray-200'
            iconBg = 'bg-gray-100'
            iconColor = 'text-gray-600'
          } else if (parsedValue.status === 'CERTIFIED') {
            statusKey = 'certified'
            type = 'certified'
            title = 'Batch Certified'
            description = `Certificate issued: KES {parsedValue.certID || 'Auto-generated'}`
            icon = <Award className="w-5 h-5" />
            bgColor = 'bg-purple-50'
            borderColor = 'border-purple-200'
            iconBg = 'bg-purple-100'
            iconColor = 'text-purple-600'
          } else if (parsedValue.kg) {
            statusKey = `delivery_KES {parsedValue.kg}_KES {parsedValue.farmerID}`
            type = 'delivery'
            title = 'Delivery Recorded'
            description = `KES {parsedValue.kg} kg from farmer KES {parsedValue.farmerID}`
            icon = <Package className="w-5 h-5" />
            bgColor = 'bg-blue-50'
            borderColor = 'border-blue-200'
            iconBg = 'bg-blue-100'
            iconColor = 'text-blue-600'
          }
          
          return {
            id: item.txID,
            type: type,
            title: title,
            description: description,
            icon: icon,
            bgColor: bgColor,
            borderColor: borderColor,
            iconBg: iconBg,
            iconColor: iconColor,
            txId: item.txID,
            timestamp: timestamp,
            date: date,
            statusKey: statusKey
          }
        })
        // Filter duplicates (keep first occurrence of each status)
        .filter(item => {
          if (!item.statusKey) return true
          if (seenStatuses.has(item.statusKey)) return false
          seenStatuses.add(item.statusKey)
          return true
        })
        // Sort by timestamp
        .sort((a, b) => {
          const aTime = parseInt(a.timestamp) || 0
          const bTime = parseInt(b.timestamp) || 0
          return aTime - bTime
        })
      
      setRecords(formattedData)
      toast.success(`Found KES {formattedData.length} unique transactions`)
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to fetch records')
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text.slice(0, 10))
    toast.success('Transaction ID copied')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '—'
    let ts = parseInt(timestamp)
    // If timestamp is 10 digits or less, it's in seconds
    if (ts.toString().length <= 10) {
      ts = ts * 1000
    }
    const date = new Date(ts)
    if (isNaN(date.getTime())) return 'Invalid date'
    return date.toLocaleString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-500 mt-1">View complete blockchain history of any batch</p>
      </div>

      {/* Search Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Batch ID</label>
              <input
                type="text"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value.toUpperCase())}
                placeholder="e.g., 2027-001"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                {loading ? 'Searching...' : 'View History'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline View */}
      {records.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 bg-gradient-to-r from-green-50 to-white border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Transaction Timeline</h3>
                <p className="text-sm text-gray-500 mt-0.5">Batch {batchId} · {records.length} events</p>
              </div>
              <div className="text-xs text-gray-400">
                Oldest → Newest
              </div>
            </div>
          </div>
          
          <div className="divide-y divide-gray-100">
            {records.map((record, idx) => (
              <div key={record.id || idx} className={`p-5 KES {record.bgColor} transition-colors`}>
                <div className="flex gap-4">
                  {/* Timeline Indicator */}
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-full KES {record.iconBg} flex items-center justify-center KES {record.iconColor} shadow-sm`}>
                      {record.icon}
                    </div>
                    {idx < records.length - 1 && (
                      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-200"></div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-gray-900">{record.title}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full KES {record.bgColor} KES {record.iconColor} border KES {record.borderColor}`}>
                            {record.type}
                          </span>
                        </div>
                        <p className="text-gray-600 mt-1">{record.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 whitespace-nowrap">
                          {formatTimestamp(record.timestamp)}
                        </p>
                      </div>
                    </div>
                    
                    {/* Transaction ID */}
                    <div className="mt-3 pt-2 flex items-center gap-2 text-xs">
                      <span className="text-gray-400">Transaction ID:</span>
                      <code className="font-mono text-gray-500 bg-white px-2 py-1 rounded border">
                        {record.txId?.slice(0, 16)}...
                      </code>
                      <button
                        onClick={() => copyToClipboard(record.txId)}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Copy full transaction ID"
                      >
                        {copiedId === record.txId?.slice(0, 10) ? (
                          <Check className="w-3.5 h-3.5 text-green-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {batchId && records.length === 0 && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No Transactions Found</h3>
          <p className="text-gray-500 mt-1">No blockchain records found for batch <span className="font-mono">{batchId}</span></p>
        </div>
      )}

      {/* Initial State */}
      {!batchId && records.length === 0 && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-10 h-10 text-green-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Search for a Batch</h3>
          <p className="text-gray-500 mt-1">Enter a batch ID above to view its blockchain history</p>
        </div>
      )}
    </div>
  )
}
