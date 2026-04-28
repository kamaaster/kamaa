import { useState, useEffect } from 'react'
import { getAvailableBatches, submitPurchaseOffer } from '../../api/purchases'
import { getAllSeasons } from '../../api/seasons'
import { Package, Send, Award, AlertCircle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'

export default function AvailableBatches() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [offerPrices, setOfferPrices] = useState({ aaPrice: '', abPrice: '', cPrice: '' })
  const [floorPrices, setFloorPrices] = useState({ aaPrice: 0, abPrice: 0, cPrice: 0 })
  const [submitting, setSubmitting] = useState(false)

  const buyerMSP = user?.mspId || 'Org3MSP'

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
    setLoading(true)
    try {
      const response = await getAvailableBatches(selectedSeason)
      const allBatches = response.data || []
      setBatches(allBatches)
      
      if (allBatches.length > 0) {
        setFloorPrices({
          aaPrice: allBatches[0].aaPriceFloor || 320,
          abPrice: allBatches[0].abPriceFloor || 280,
          cPrice: allBatches[0].cPriceFloor || 220
        })
      }
    } catch (error) {
      console.error('Error fetching batches:', error)
      setBatches([])
    } finally {
      setLoading(false)
    }
  }

  const hasOfferBeenMade = (batch) => {
    return batch.buyerMSP === buyerMSP
  }

  const handleSubmitOffer = async () => {
    const aa = parseInt(offerPrices.aaPrice)
    const ab = parseInt(offerPrices.abPrice)
    const c = parseInt(offerPrices.cPrice)
    
    if (!aa || !ab || !c) {
      toast.error('Please enter all prices')
      return
    }
    
    if (aa < floorPrices.aaPrice) {
      toast.error(`AA price (KES ${aa}) is below floor price (KES ${floorPrices.aaPrice})`)
      return
    }
    if (ab < floorPrices.abPrice) {
      toast.error(`AB price (KES ${ab}) is below floor price (KES ${floorPrices.abPrice})`)
      return
    }
    if (c < floorPrices.cPrice) {
      toast.error(`C price (KES ${c}) is below floor price (KES ${floorPrices.cPrice})`)
      return
    }

    setSubmitting(true)
    try {
      await submitPurchaseOffer({
        batchID: selectedBatch.batchID,
        aaPrice: aa,
        abPrice: ab,
        cPrice: c
      })
      toast.success('Purchase offer submitted successfully')
      setSelectedBatch(null)
      setOfferPrices({ aaPrice: '', abPrice: '', cPrice: '' })
      fetchBatches()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit offer')
    } finally {
      setSubmitting(false)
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
          <h1 className="text-2xl font-bold text-gray-900">Available Batches</h1>
          <p className="text-gray-500 mt-1">Certified batches ready for purchase</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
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
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Certified Batches</h3>
          <p className="text-gray-500 mt-1">No batches available for purchase in this season</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {batches.map((batch) => {
            const offerMade = hasOfferBeenMade(batch)
            return (
              <div key={batch.batchID} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h2 className="text-xl font-bold text-gray-900">{batch.batchID}</h2>
                      <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        CERTIFIED
                      </span>
                      {batch.certID && (
                        <span className="text-xs text-gray-400">ID: {batch.certID}</span>
                      )}
                      {offerMade && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Offer Made
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-3 gap-6 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">AA Grade</p>
                        <p className="text-xl font-semibold text-green-600">{batch.aaKg || 0} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">AB Grade</p>
                        <p className="text-xl font-semibold text-blue-600">{batch.abKg || 0} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">C Grade</p>
                        <p className="text-xl font-semibold text-yellow-600">{batch.cKg || 0} kg</p>
                      </div>
                    </div>

                    <div className="flex gap-4 text-sm text-gray-500">
                      {batch.moisture && <span>Moisture: {batch.moisture}%</span>}
                      {batch.outturn && <span>Outturn: {batch.outturn}%</span>}
                      <span>Total Cherry: {batch.totalCherryKg?.toLocaleString()} kg</span>
                    </div>
                  </div>
                  
                  {!offerMade ? (
                    <button
                      onClick={() => setSelectedBatch(batch)}
                      className="ml-4 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                    >
                      Make Offer
                    </button>
                  ) : (
                    <button
                      disabled
                      className="ml-4 px-5 py-2.5 bg-gray-300 text-gray-500 font-medium rounded-lg cursor-not-allowed"
                    >
                      Offer Submitted
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Offer Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Make Offer</h2>
              <button onClick={() => setSelectedBatch(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-gray-500 mb-4">Batch: {selectedBatch.batchID}</p>
            
            <div className="bg-yellow-50 rounded-lg p-3 mb-4 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
              <div className="text-xs text-yellow-700">
                <p className="font-medium">Floor Prices (minimum):</p>
                <p>AA: KES {floorPrices.aaPrice}/kg | AB: KES {floorPrices.abPrice}/kg | C: KES {floorPrices.cPrice}/kg</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  AA Grade Price (KES/kg) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={offerPrices.aaPrice}
                  onChange={(e) => setOfferPrices({ ...offerPrices, aaPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  placeholder={`Min: KES ${floorPrices.aaPrice}`}
                />
                <p className="text-xs text-gray-400 mt-1">Minimum allowed: KES {floorPrices.aaPrice}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  AB Grade Price (KES/kg) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={offerPrices.abPrice}
                  onChange={(e) => setOfferPrices({ ...offerPrices, abPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  placeholder={`Min: KES ${floorPrices.abPrice}`}
                />
                <p className="text-xs text-gray-400 mt-1">Minimum allowed: KES {floorPrices.abPrice}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  C Grade Price (KES/kg) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={offerPrices.cPrice}
                  onChange={(e) => setOfferPrices({ ...offerPrices, cPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  placeholder={`Min: KES ${floorPrices.cPrice}`}
                />
                <p className="text-xs text-gray-400 mt-1">Minimum allowed: KES {floorPrices.cPrice}</p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedBatch(null)} className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button 
                onClick={handleSubmitOffer} 
                disabled={submitting}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Offer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
