import { useState, useEffect } from 'react'
import { getBatchesBySeason } from '../../api/batches'
import { getDeliveriesByBatch, getTodayDeliveries, recordDelivery } from '../../api/deliveries'
import { getAllSeasons } from '../../api/seasons'
import { Package, Truck, Plus, Send } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Deliveries() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [openBatches, setOpenBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [deliveries, setDeliveries] = useState([])
  const [todayDeliveries, setTodayDeliveries] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [newDelivery, setNewDelivery] = useState({
    batchID: '',
    farmerID: '',
    kg: ''
  })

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
      fetchOpenBatches()
    }
  }, [selectedSeason])

  const fetchOpenBatches = async () => {
    try {
      const response = await getBatchesBySeason(selectedSeason)
      const allBatches = response.data || []
      const open = allBatches.filter(b => b.status === 'OPEN')
      setOpenBatches(open)
      if (open.length > 0 && !selectedBatch) {
        setSelectedBatch(open[0])
        fetchDeliveries(open[0].batchID)
      } else if (open.length === 0) {
        setSelectedBatch(null)
        setDeliveries([])
        setTodayDeliveries([])
      }
    } catch (error) {
      console.error('Error fetching batches:', error)
      setOpenBatches([])
    }
  }

  const fetchDeliveries = async (batchId) => {
    try {
      const [deliveriesRes, todayRes] = await Promise.all([
        getDeliveriesByBatch(batchId),
        getTodayDeliveries(batchId)
      ])
      setDeliveries(deliveriesRes.data || [])
      setTodayDeliveries(todayRes.data || [])
    } catch (error) {
      console.error('Error fetching deliveries:', error)
      setDeliveries([])
      setTodayDeliveries([])
    }
  }

  const handleBatchChange = (batchId) => {
    const batch = openBatches.find(b => b.batchID === batchId)
    setSelectedBatch(batch)
    fetchDeliveries(batchId)
  }

  const handleRecordDelivery = async () => {
    if (!newDelivery.batchID || !newDelivery.farmerID || !newDelivery.kg) {
      toast.error('Please fill all fields')
      return
    }
    try {
      await recordDelivery({
        batchID: newDelivery.batchID,
        farmerID: newDelivery.farmerID,
        kg: parseInt(newDelivery.kg)
      })
      toast.success('Delivery recorded successfully. SMS sent to farmer.')
      setShowModal(false)
      setNewDelivery({ batchID: '', farmerID: '', kg: '' })
      if (selectedBatch) {
        fetchDeliveries(selectedBatch.batchID)
      }
      fetchOpenBatches()
    } catch (error) {
      console.error('Record delivery error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to record delivery')
    }
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleString()
  }

  const todayTotal = todayDeliveries.reduce((sum, d) => sum + (d.kg || 0), 0)
  const batchTotal = deliveries.reduce((sum, d) => sum + (d.kg || 0), 0)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Deliveries</h1>
        <div className="flex gap-3">
          {seasons.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              {seasons.map(season => (
                <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                  {season.seasonID || season.id}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Record Delivery
          </button>
        </div>
      </div>

      {seasons.length === 0 ? (
        <div className="card text-center py-12">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No seasons found. Please create a season first.</p>
        </div>
      ) : openBatches.length === 0 ? (
        <div className="card text-center py-12">
          <Truck className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No open batches found for season {selectedSeason}. Please open a batch first.</p>
        </div>
      ) : (
        <>
          {/* Batch Selector */}
          <div className="card mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
              <label className="font-medium">Select Open Batch:</label>
              <select
                value={selectedBatch?.batchID || ''}
                onChange={(e) => handleBatchChange(e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg"
              >
                {openBatches.map(batch => (
                  <option key={batch.batchID} value={batch.batchID}>
                    {batch.batchID}
                  </option>
                ))}
              </select>
              {selectedBatch && (
                <div className="flex gap-4 text-sm">
                  <span className="text-gray-600">Batch Total: {batchTotal} kg</span>
                  <span className="text-green-600">Today: {todayTotal} kg</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Deliveries */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-green-600" />
                Today's Deliveries - {selectedBatch?.batchID}
              </h2>
              {todayDeliveries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No deliveries recorded today</p>
              ) : (
                <div className="space-y-3">
                  {todayDeliveries.map((delivery, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">{delivery.farmerID}</p>
                        <p className="text-xs text-gray-500">{formatTimestamp(delivery.timestamp)}</p>
                      </div>
                      <p className="font-semibold text-green-600">{delivery.kg} kg</p>
                    </div>
                  ))}
                  <div className="border-t pt-3 flex justify-between font-semibold">
                    <span>Total Today:</span>
                    <span>{todayTotal} kg</span>
                  </div>
                </div>
              )}
            </div>

            {/* All Deliveries for Batch */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-green-600" />
                All Deliveries - {selectedBatch?.batchID}
              </h2>
              {deliveries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No deliveries recorded for this batch</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {deliveries.map((delivery, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{delivery.farmerID}</p>
                        <p className="text-xs text-gray-500">{formatTimestamp(delivery.timestamp)}</p>
                      </div>
                      <p className="font-semibold">{delivery.kg} kg</p>
                    </div>
                  ))}
                  <div className="border-t pt-3 flex justify-between font-semibold">
                    <span>Batch Total:</span>
                    <span>{batchTotal} kg</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Record Delivery Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Record Delivery</h2>
            <p className="text-sm text-gray-500 mb-4">Season: {selectedSeason}</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Batch (Open Batches Only)</label>
                <select
                  value={newDelivery.batchID}
                  onChange={(e) => setNewDelivery({ ...newDelivery, batchID: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select batch</option>
                  {openBatches.map(batch => (
                    <option key={batch.batchID} value={batch.batchID}>
                      {batch.batchID}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Farmer ID</label>
                <input
                  type="text"
                  value={newDelivery.farmerID}
                  onChange={(e) => setNewDelivery({ ...newDelivery, farmerID: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., F-001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">KG Delivered</label>
                <input
                  type="number"
                  value={newDelivery.kg}
                  onChange={(e) => setNewDelivery({ ...newDelivery, kg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Enter kilograms"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button onClick={handleRecordDelivery} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg">
                <Send className="w-4 h-4" />
                Record & Send SMS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
