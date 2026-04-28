import { useState } from 'react'
import { getHistoryForBatch, getFarmerAuditLog } from '../../api/audit'
import { getAllSeasons } from '../../api/seasons'
import { Search, Copy, Check } from 'lucide-react'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export default function AuditLog() {
  const [loading, setLoading] = useState(false)
  const [searchType, setSearchType] = useState('batch')
  const [searchId, setSearchId] = useState('')
  const [selectedSeason, setSelectedSeason] = useState('')
  const [seasons, setSeasons] = useState([])
  const [records, setRecords] = useState([])
  const [copiedId, setCopiedId] = useState(null)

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
    }
  }

  const handleSearch = async () => {
    if (!searchId) {
      toast.error(`Please enter a KES {searchType} ID`)
      return
    }
    
    setLoading(true)
    try {
      let response
      if (searchType === 'batch') {
        response = await getHistoryForBatch(searchId)
      } else if (searchType === 'farmer') {
        if (!selectedSeason) {
          toast.error('Please select a season')
          setLoading(false)
          return
        }
        response = await getFarmerAuditLog(searchId, selectedSeason)
      } else {
        toast.error('Delivery audit not implemented yet')
        setLoading(false)
        return
      }
      
      const data = response.data || []
      
      const formattedData = data.map(item => {
        let parsedValue = {}
        try {
          parsedValue = typeof item.value === 'string' ? JSON.parse(item.value) : item
        } catch (e) {
          parsedValue = item
        }
        
        let type = 'TRANSACTION'
        if (parsedValue.status === 'OPEN') type = 'BATCH_OPEN'
        else if (parsedValue.status === 'CLOSED') type = 'BATCH_CLOSED'
        else if (parsedValue.kg) type = 'DELIVERY'
        else if (parsedValue.amount) type = 'LOAN'
        
        return {
          id: item.txID || item.id,
          type: type,
          description: getDescription(type, parsedValue, searchId),
          txId: item.txID || item.id,
          timestamp: item.timestamp || new Date().toISOString(),
          status: parsedValue.status,
          kg: parsedValue.kg,
          amount: parsedValue.amount
        }
      })
      
      setRecords(formattedData)
      
      if (formattedData.length === 0) {
        toast.info(`No audit records found for KES {searchType}: KES {searchId}`)
      } else {
        toast.success(`Found KES {formattedData.length} records`)
      }
    } catch (error) {
      console.error('Error fetching audit records:', error)
      toast.error('Failed to fetch audit records')
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  const getDescription = (type, data, id) => {
    switch(type) {
      case 'BATCH_OPEN':
        return `Batch KES {id} was opened`
      case 'BATCH_CLOSED':
        return `Batch KES {id} was closed with KES {data.totalCherryKg || 0} kg`
      case 'DELIVERY':
        return `Delivery: KES {data.kg} kg recorded for batch KES {data.batchID || id}`
      case 'LOAN':
        return `Loan: KES KES {data.amount} recorded for farmer KES {id}`
      default:
        return JSON.stringify(data)
    }
  }

  const getTypeColor = (type) => {
    if (type === 'BATCH_OPEN') return 'bg-green-100 text-green-800'
    if (type === 'BATCH_CLOSED') return 'bg-red-100 text-red-800'
    if (type === 'DELIVERY') return 'bg-blue-100 text-blue-800'
    if (type === 'LOAN') return 'bg-yellow-100 text-yellow-800'
    return 'bg-gray-100 text-gray-800'
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text.slice(0, 10))
    toast.success('TX ID copied')
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-600 mt-1">Blockchain transaction history</p>
      </div>

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="px-4 py-2 border rounded-lg w-40"
          >
            <option value="batch">Batch</option>
            <option value="farmer">Farmer</option>
          </select>
          
          {searchType === 'farmer' && seasons.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="px-4 py-2 border rounded-lg w-40"
            >
              {seasons.map(season => (
                <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                  {season.seasonID || season.id}
                </option>
              ))}
            </select>
          )}
          
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value.toUpperCase())}
            placeholder={`Enter KES {searchType} ID (e.g., KES {searchType === 'farmer' ? 'F-001' : '2027-001'})`}
            className="flex-1 px-4 py-2 border rounded-lg"
          />
          
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {records.length > 0 && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Description</th>
                  <th className="text-left p-3">Transaction ID</th>
                  <th className="text-left p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, idx) => (
                  <tr key={idx} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium KES {getTypeColor(record.type)}`}>
                        {record.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-sm">{record.description}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                          {record.txId.slice(0, 16)}...
                        </code>
                        <button
                          onClick={() => copyToClipboard(record.txId)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Copy className="w-3 h-3 text-gray-400" />
                        </button>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-gray-500">{record.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {searchId && records.length === 0 && !loading && (
        <div className="card text-center py-12">
          <p className="text-gray-500">No audit records found for {searchType}: {searchId}</p>
        </div>
      )}
    </div>
  )
}
