import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getFarmerAuditLog } from '../../api/audit'
import { getAllSeasons } from '../../api/seasons'
import { Copy, Check, Search, Calendar, Package, DollarSign, Truck, Clock, Award, User } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BlockchainRecord() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [records, setRecords] = useState([])
  const [filteredRecords, setFilteredRecords] = useState([])
  const [filterType, setFilterType] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  const farmerId = user?.farmerId || 'F-001'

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
      fetchRecords()
    }
  }, [selectedSeason])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const response = await getFarmerAuditLog(farmerId, selectedSeason)
      const data = response.data || []
      
      // Format records with icons, colors, and proper timestamps
      const formattedData = data.map(record => {
        let type = 'transaction'
        let icon = <Clock className="w-4 h-4" />
        let bgColor = 'bg-gray-100'
        let textColor = 'text-gray-700'
        let description = ''
        
        // Parse the value JSON
        let parsedValue = {}
        try {
          parsedValue = JSON.parse(record.value)
        } catch (e) {
          parsedValue = record
        }
        
        // Determine type and description
        if (parsedValue.docType === 'delivery' || record.key?.startsWith('DEL_')) {
          type = 'delivery'
          icon = <Truck className="w-4 h-4" />
          bgColor = 'bg-blue-100'
          textColor = 'text-blue-700'
          description = `Delivered ${parsedValue.kg} kg to batch ${parsedValue.batchID}`
        } else if (record.key?.startsWith('FARMER_')) {
          type = 'registration'
          icon = <User className="w-4 h-4" />
          bgColor = 'bg-purple-100'
          textColor = 'text-purple-700'
          description = `Farmer registration: ${parsedValue.name}`
        } else if (parsedValue.docType === 'earnings') {
          type = 'earnings'
          icon = <DollarSign className="w-4 h-4" />
          bgColor = 'bg-green-100'
          textColor = 'text-green-700'
          description = `Earnings recorded: KES ${parsedValue.amount}`
        } else if (parsedValue.docType === 'loan') {
          type = 'loan'
          icon = <Package className="w-4 h-4" />
          bgColor = 'bg-yellow-100'
          textColor = 'text-yellow-700'
          description = `Loan of KES ${parsedValue.amount} recorded`
        } else if (parsedValue.docType === 'settlement') {
          type = 'settlement'
          icon = <Award className="w-4 h-4" />
          bgColor = 'bg-purple-100'
          textColor = 'text-purple-700'
          description = `Season settlement: KES ${parsedValue.netPayout}`
        } else {
          description = `Transaction recorded on blockchain`
        }
        
        // Format timestamp (handles both string dates and Unix timestamps)
        let formattedTimestamp = ''
        if (record.timestamp) {
          // Check if timestamp is a Unix timestamp (numeric string)
          if (/^\d+$/.test(record.timestamp) && record.timestamp.length > 10) {
            const date = new Date(parseInt(record.timestamp) * 1000)
            formattedTimestamp = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          } else {
            // Already formatted date string
            formattedTimestamp = new Date(record.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          }
        } else {
          formattedTimestamp = 'Date not available'
        }
        
        return {
          id: record.txID,
          type: type,
          typeDisplay: type,
          icon: icon,
          bgColor: bgColor,
          textColor: textColor,
          description: description,
          txId: record.txID,
          timestamp: formattedTimestamp,
          rawTimestamp: record.timestamp
        }
      })
      
      setRecords(formattedData)
      setFilteredRecords(formattedData)
    } catch (error) {
      console.error('Error fetching audit records:', error)
      setRecords([])
      setFilteredRecords([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = records
    
    if (filterType !== 'all') {
      filtered = filtered.filter(r => r.type === filterType)
    }
    
    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.txId?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    setFilteredRecords(filtered)
  }, [filterType, searchTerm, records])

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text.slice(0, 10))
    toast.success('Transaction ID copied')
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Blockchain Record</h1>
        <p className="text-gray-500 mt-0.5">Your immutable transaction history</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4">
        {/* Season Selector */}
        {seasons.length > 0 && (
          <div className="flex justify-end">
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-green-500 focus:border-green-500 bg-white"
            >
              {seasons.map(season => (
                <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                  Season {season.seasonID || season.id}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by description or transaction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-green-500 focus:border-green-500"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              filterType === 'all' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            All ({records.length})
          </button>
          <button
            onClick={() => setFilterType('delivery')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${
              filterType === 'delivery' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Truck className="w-3 h-3" />
            Deliveries
          </button>
          <button
            onClick={() => setFilterType('earnings')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${
              filterType === 'earnings' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <DollarSign className="w-3 h-3" />
            Earnings
          </button>
          <button
            onClick={() => setFilterType('loan')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${
              filterType === 'loan' ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Package className="w-3 h-3" />
            Loans
          </button>
        </div>
      </div>

      {/* Records List */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No records found</p>
          <p className="text-sm text-gray-400 mt-1">Try a different filter or season</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((record, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 ${record.bgColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  {record.icon}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${record.bgColor} ${record.textColor}`}>
                        {record.typeDisplay?.toUpperCase()}
                      </span>
                      <p className="text-gray-800 mt-2 text-sm">{record.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {record.timestamp}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="text-xs text-gray-400 font-mono">
                      TX: {record.txId?.slice(0, 16)}...
                    </code>
                    <button
                      onClick={() => copyToClipboard(record.txId)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      {copiedId === record.txId?.slice(0, 10) ? (
                        <Check className="w-3 h-3 text-green-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
