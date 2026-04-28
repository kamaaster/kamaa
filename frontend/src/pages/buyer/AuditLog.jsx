import { useState, useEffect } from 'react'
import { getHistoryForBatch } from '../../api/audit'
import { Search, Filter, Copy, Check, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BuyerAuditLog() {
  const [loading, setLoading] = useState(false)
  const [searchBatchId, setSearchBatchId] = useState('')
  const [records, setRecords] = useState([])
  const [filteredRecords, setFilteredRecords] = useState([])
  const [filterType, setFilterType] = useState('all')
  const [copiedId, setCopiedId] = useState(null)

  const handleSearch = async () => {
    if (!searchBatchId) return
    
    setLoading(true)
    try {
      const response = await getHistoryForBatch(searchBatchId)
      setRecords(response.data || [])
      setFilteredRecords(response.data || [])
    } catch (error) {
      // Mock buyer audit records
      setRecords([
        {
          id: '1',
          type: 'OFFER',
          description: `Submitted purchase offer for batch KES {searchBatchId}`,
          timestamp: '2024-02-20T10:30:00Z',
          txId: '8a7f3e2d1c0b9a8f9e7d6c5b4a3f2e1d',
          blockNumber: 1245,
          userId: 'buyer_agent',
          details: { aaPrice: 350, abPrice: 310, cPrice: 250, totalValue: 2897500 }
        },
        {
          id: '2',
          type: 'PAYMENT',
          description: `Triggered payment for batch KES {searchBatchId}`,
          timestamp: '2024-02-21T14:15:00Z',
          txId: '9b8f4e3d2c1b0a9e8f7d6c5b4a3f2e1c',
          blockNumber: 1289,
          userId: 'buyer_agent',
          details: { paymentAmount: 2897500, farmerCount: 38 }
        },
        {
          id: '3',
          type: 'CONFIRMATION',
          description: `Confirmed delivery receipt for batch KES {searchBatchId}`,
          timestamp: '2024-02-25T09:00:00Z',
          txId: '7c6f5e4d3c2b1a0d9f8e7d6c5b4a3f2e',
          blockNumber: 1356,
          userId: 'buyer_agent',
          details: { receiptDate: '2024-02-25', status: 'PURCHASED' }
        },
      ])
      setFilteredRecords([
        {
          id: '1',
          type: 'OFFER',
          description: `Submitted purchase offer for batch KES {searchBatchId}`,
          timestamp: '2024-02-20T10:30:00Z',
          txId: '8a7f3e2d1c0b9a8f9e7d6c5b4a3f2e1d',
          blockNumber: 1245,
          userId: 'buyer_agent',
          details: { aaPrice: 350, abPrice: 310, cPrice: 250, totalValue: 2897500 }
        },
        {
          id: '2',
          type: 'PAYMENT',
          description: `Triggered payment for batch KES {searchBatchId}`,
          timestamp: '2024-02-21T14:15:00Z',
          txId: '9b8f4e3d2c1b0a9e8f7d6c5b4a3f2e1c',
          blockNumber: 1289,
          userId: 'buyer_agent',
          details: { paymentAmount: 2897500, farmerCount: 38 }
        },
        {
          id: '3',
          type: 'CONFIRMATION',
          description: `Confirmed delivery receipt for batch KES {searchBatchId}`,
          timestamp: '2024-02-25T09:00:00Z',
          txId: '7c6f5e4d3c2b1a0d9f8e7d6c5b4a3f2e',
          blockNumber: 1356,
          userId: 'buyer_agent',
          details: { receiptDate: '2024-02-25', status: 'PURCHASED' }
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = records
    if (filterType !== 'all') {
      filtered = filtered.filter(r => r.type === filterType.toUpperCase())
    }
    setFilteredRecords(filtered)
  }, [filterType, records])

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text.slice(0, 10))
    toast.success('TX ID copied')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getTypeColor = (type) => {
    const colors = {
      'OFFER': 'bg-blue-100 text-blue-800',
      'PAYMENT': 'bg-green-100 text-green-800',
      'CONFIRMATION': 'bg-purple-100 text-purple-800',
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Buyer Audit Log</h1>
        <p className="text-gray-600 mt-1">Offer, payment, and confirmation history</p>
      </div>

      {/* Search Section */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={searchBatchId}
            onChange={(e) => setSearchBatchId(e.target.value)}
            placeholder="Enter Batch ID (e.g., B-001)"
            className="flex-1 px-4 py-2 border rounded-lg"
          />
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Search className="w-4 h-4" />
            Search Batch
          </button>
        </div>
      </div>

      {records.length > 0 && (
        <>
          {/* Filters */}
          <div className="card mb-6">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-lg text-sm transition-colors KES {
                  filterType === 'all' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('OFFER')}
                className={`px-3 py-1 rounded-lg text-sm transition-colors KES {
                  filterType === 'OFFER' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Offers
              </button>
              <button
                onClick={() => setFilterType('PAYMENT')}
                className={`px-3 py-1 rounded-lg text-sm transition-colors KES {
                  filterType === 'PAYMENT' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Payments
              </button>
              <button
                onClick={() => setFilterType('CONFIRMATION')}
                className={`px-3 py-1 rounded-lg text-sm transition-colors KES {
                  filterType === 'CONFIRMATION' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Confirmations
              </button>
            </div>
          </div>

          {/* Records Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3">Type</th>
                    <th className="text-left p-3">Description</th>
                    <th className="text-left p-3">Block</th>
                    <th className="text-left p-3">User</th>
                    <th className="text-left p-3">Transaction ID</th>
                    <th className="text-left p-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} className="border-t hover:bg-gray-50">
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium KES {getTypeColor(record.type)}`}>
                          {record.type}
                        </span>
                       </td>
                      <td className="p-3 text-sm">{record.description}</td>
                      <td className="p-3 text-sm font-mono">{record.blockNumber}</td>
                      <td className="p-3 text-sm">{record.userId}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                            {record.txId.slice(0, 12)}...
                          </code>
                          <button
                            onClick={() => copyToClipboard(record.txId)}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            {copiedId === record.txId.slice(0, 10) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-gray-400" />
                            )}
                          </button>
                        </div>
                       </td>
                      <td className="p-3 text-sm text-gray-500">
                        {new Date(record.timestamp).toLocaleString()}
                       </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="card mt-6">
            <h3 className="font-semibold mb-3">Transaction Summary</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {records.filter(r => r.type === 'OFFER').length}
                </p>
                <p className="text-sm text-gray-600">Offers Made</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {records.filter(r => r.type === 'PAYMENT').length}
                </p>
                <p className="text-sm text-gray-600">Payments Made</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {records.filter(r => r.type === 'CONFIRMATION').length}
                </p>
                <p className="text-sm text-gray-600">Confirmations</p>
              </div>
            </div>
          </div>
        </>
      )}

      {searchBatchId && records.length === 0 && !loading && (
        <div className="card text-center py-12">
          <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No buyer records found for batch: {searchBatchId}</p>
        </div>
      )}
    </div>
  )
}
