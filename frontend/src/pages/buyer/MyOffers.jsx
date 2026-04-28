import { useState, useEffect } from 'react'
import { getAvailableBatches, triggerPayment, confirmDeliveryReceipt } from '../../api/purchases'
import { getAllSeasons } from '../../api/seasons'
import { ShoppingCart, DollarSign, Truck, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'

export default function MyOffers() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [offers, setOffers] = useState([])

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
    }
  }

  useEffect(() => {
    if (selectedSeason) {
      fetchOffers()
    }
  }, [selectedSeason])

  const fetchOffers = async () => {
    setLoading(true)
    try {
      const response = await getAvailableBatches(selectedSeason)
      const allBatches = response.data || []
      const myOffers = allBatches.filter(batch => batch.buyerMSP === buyerMSP)
      setOffers(myOffers)
    } catch (error) {
      console.error('Error fetching offers:', error)
      setOffers([])
    } finally {
      setLoading(false)
    }
  }

  const handleTriggerPayment = async (batchId) => {
    setProcessing(batchId)
    try {
      await triggerPayment(batchId)
      toast.success(`Payment triggered for batch ${batchId}`)
      await fetchOffers()
    } catch (error) {
      console.error('Payment error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to trigger payment')
    } finally {
      setProcessing(null)
    }
  }

  const handleConfirmReceipt = async (batchId) => {
    setProcessing(batchId)
    try {
      await confirmDeliveryReceipt(batchId)
      toast.success(`Delivery confirmed for batch ${batchId}`)
      await fetchOffers()
      window.dispatchEvent(new Event('purchaseUpdated'))
    } catch (error) {
      console.error('Confirmation error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to confirm receipt')
    } finally {
      setProcessing(null)
    }
  }

  const calculateTotalValue = (offer) => {
    return (offer.aaKg * offer.aaPricePerKg) + (offer.abKg * offer.abPricePerKg) + (offer.cKg * offer.cPricePerKg)
  }

  const isPaymentTriggered = (offer) => {
    return offer.paymentDate || offer.totalPayment > 0
  }

  const pendingOffers = offers.filter(o => o.status === 'CERTIFIED' && !isPaymentTriggered(o))
  const paidOffers = offers.filter(o => o.status === 'CERTIFIED' && isPaymentTriggered(o))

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
          <h1 className="text-2xl font-bold text-gray-900">My Offers</h1>
          <p className="text-gray-500">Track your purchase offers and payments</p>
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

      {/* Stats Cards - Only 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-5 text-center">
          <ShoppingCart className="w-7 h-7 text-yellow-600 mx-auto mb-2" />
          <p className="text-3xl font-bold">{pendingOffers.length}</p>
          <p className="text-sm text-gray-600">Pending Offers</p>
        </div>
        <div className="bg-white rounded-xl border p-5 text-center">
          <DollarSign className="w-7 h-7 text-blue-600 mx-auto mb-2" />
          <p className="text-3xl font-bold">{paidOffers.length}</p>
          <p className="text-sm text-gray-600">Payment Triggered</p>
        </div>
      </div>

      {/* Pending Offers - Need to trigger payment */}
      {pendingOffers.length > 0 && (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="p-4 bg-yellow-50 border-b">
            <h2 className="font-semibold text-yellow-800">Pending Offers - Trigger Payment</h2>
            <p className="text-sm text-yellow-600">Click "Trigger Payment" to calculate farmer earnings</p>
          </div>
          <div className="divide-y">
            {pendingOffers.map((offer) => {
              const totalValue = calculateTotalValue(offer)
              return (
                <div key={offer.batchID} className="p-5 hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg">{offer.batchID}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        AA: {offer.aaKg}kg @ KES {offer.aaPricePerKg} | 
                        AB: {offer.abKg}kg @ KES {offer.abPricePerKg} | 
                        C: {offer.cKg}kg @ KES {offer.cPricePerKg}
                      </p>
                      <p className="text-sm font-semibold text-green-600 mt-1">Total: KES {totalValue.toLocaleString()}</p>
                    </div>
                    <button
                      onClick={() => handleTriggerPayment(offer.batchID)}
                      disabled={processing === offer.batchID}
                      className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      {processing === offer.batchID ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
                      Trigger Payment
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Paid Offers - Ready for receipt confirmation */}
      {paidOffers.length > 0 && (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="p-4 bg-blue-50 border-b">
            <h2 className="font-semibold text-blue-800">Payment Triggered - Confirm Receipt</h2>
            <p className="text-sm text-blue-600">Click "Confirm Receipt" to complete the purchase</p>
          </div>
          <div className="divide-y">
            {paidOffers.map((offer) => {
              const totalValue = calculateTotalValue(offer)
              return (
                <div key={offer.batchID} className="p-5 hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg">{offer.batchID}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        AA: {offer.aaKg}kg | AB: {offer.abKg}kg | C: {offer.cKg}kg
                      </p>
                      <p className="text-sm font-semibold text-green-600 mt-1">Amount: KES {totalValue.toLocaleString()}</p>
                    </div>
                    <button
                      onClick={() => handleConfirmReceipt(offer.batchID)}
                      disabled={processing === offer.batchID}
                      className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      {processing === offer.batchID ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                      Confirm Receipt
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {offers.length === 0 && (
        <div className="bg-white rounded-xl border p-12 text-center">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No Offers Yet</h3>
          <p className="text-gray-500">Browse available batches to make your first offer</p>
        </div>
      )}
    </div>
  )
}
