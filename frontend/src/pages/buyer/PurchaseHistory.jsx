import { useState, useEffect } from 'react'
import { getAvailableBatches } from '../../api/purchases'
import { getAllSeasons } from '../../api/seasons'
import { History, Download, Eye, Package, DollarSign, Calendar, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PurchaseHistory() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('all')
  const [purchases, setPurchases] = useState([])

  useEffect(() => {
    fetchSeasons()
  }, [])

  // Listen for purchase updates
  useEffect(() => {
    window.addEventListener('purchaseUpdated', fetchPurchases)
    return () => window.removeEventListener('purchaseUpdated', fetchPurchases)
  }, [selectedSeason])

  const fetchSeasons = async () => {
    try {
      const response = await getAllSeasons()
      const seasonList = response.data || []
      setSeasons(seasonList)
    } catch (error) {
      console.error('Error fetching seasons:', error)
    }
  }

  const fetchPurchases = async () => {
    setLoading(true)
    try {
      const response = await getAvailableBatches(selectedSeason === 'all' ? seasons[0]?.seasonID : selectedSeason)
      const allBatches = response.data || []
      // Get batches that are PURCHASED and have buyer MSP as Org3MSP
      const purchased = allBatches.filter(b => b.status === 'PURCHASED' && b.buyerMSP === 'Org3MSP')
      setPurchases(purchased)
    } catch (error) {
      console.error('Error fetching purchases:', error)
      setPurchases([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (seasons.length > 0) {
      fetchPurchases()
    }
  }, [selectedSeason, seasons])

  const calculateTotalValue = (purchase) => {
    return (purchase.aaKg * purchase.aaPricePerKg) + (purchase.abKg * purchase.abPricePerKg) + (purchase.cKg * purchase.cPricePerKg)
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    const date = new Date(parseInt(timestamp) * 1000)
    return date.toLocaleDateString()
  }

  const handleDownloadReceipt = (purchase) => {
    const totalValue = calculateTotalValue(purchase)
    const receipt = `
========================================
   KIRINYAGA COFFEE COOPERATIVE
   OFFICIAL PURCHASE RECEIPT
========================================

Batch ID: ${purchase.batchID}
Certificate: ${purchase.certID || 'N/A'}
Purchase Date: ${formatDate(purchase.paymentDate || purchase.closedAt)}

----------------------------------------
GRADE BREAKDOWN
----------------------------------------
AA Grade: ${purchase.aaKg} kg @ KES ${purchase.aaPricePerKg}/kg
AB Grade: ${purchase.abKg} kg @ KES ${purchase.abPricePerKg}/kg
C Grade: ${purchase.cKg} kg @ KES ${purchase.cPricePerKg}/kg

----------------------------------------
TOTAL AMOUNT: KES ${totalValue.toLocaleString()}
----------------------------------------

Quality Metrics:
- Moisture: ${purchase.moisture || 'N/A'}%
- Outturn Ratio: ${purchase.outturn || 'N/A'}%

========================================
Thank you for your purchase!
========================================
    `
    const blob = new Blob([receipt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `receipt_${purchase.batchID}_${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Receipt downloaded')
  }

  const filteredPurchases = selectedSeason === 'all' 
    ? purchases 
    : purchases.filter(p => p.seasonID === selectedSeason)

  const totalSpent = filteredPurchases.reduce((sum, p) => sum + calculateTotalValue(p), 0)
  const totalKg = filteredPurchases.reduce((sum, p) => sum + (p.aaKg + p.abKg + p.cKg), 0)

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
          <h1 className="text-2xl font-bold text-gray-900">Purchase History</h1>
          <p className="text-gray-500 mt-1">View all your completed coffee purchases</p>
        </div>
        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="all">All Seasons</option>
          {seasons.map(season => (
            <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
              Season {season.seasonID || season.id}
            </option>
          ))}
        </select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border p-5 text-center">
          <Package className="w-7 h-7 text-green-600 mx-auto mb-2" />
          <p className="text-3xl font-bold">{filteredPurchases.length}</p>
          <p className="text-sm text-gray-500">Total Purchases</p>
        </div>
        <div className="bg-white rounded-xl border p-5 text-center">
          <DollarSign className="w-7 h-7 text-green-600 mx-auto mb-2" />
          <p className="text-3xl font-bold">{totalKg.toLocaleString()} kg</p>
          <p className="text-sm text-gray-500">Total Coffee Purchased</p>
        </div>
        <div className="bg-white rounded-xl border p-5 text-center">
          <History className="w-7 h-7 text-green-600 mx-auto mb-2" />
          <p className="text-3xl font-bold">KES {totalSpent.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Total Spent</p>
        </div>
      </div>

      {/* Purchases List */}
      {filteredPurchases.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Purchases Yet</h3>
          <p className="text-gray-500 mt-1">Complete your first purchase to see it here</p>
          <p className="text-sm text-gray-400 mt-2">Go to Available Batches → Make Offer → Trigger Payment → Confirm Receipt</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPurchases.map((purchase) => {
            const totalValue = calculateTotalValue(purchase)
            return (
              <div key={purchase.batchID} className="bg-white rounded-xl border overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h2 className="text-xl font-bold text-gray-900">{purchase.batchID}</h2>
                        <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          PURCHASED
                        </span>
                        {purchase.certID && (
                          <span className="text-xs text-gray-400">Cert: {purchase.certID}</span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500">Purchase Date</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <p className="text-sm font-medium">{formatDate(purchase.paymentDate || purchase.closedAt)}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Total Amount</p>
                          <p className="text-lg font-semibold text-green-600">KES {totalValue.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs font-medium text-gray-700 mb-2">Grade Breakdown</p>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <div>
                            <span className="text-green-600">AA:</span>
                            <span className="font-medium ml-1">{purchase.aaKg} kg</span>
                            <span className="text-gray-400 ml-1">@ KES {purchase.aaPricePerKg}</span>
                          </div>
                          <div>
                            <span className="text-blue-600">AB:</span>
                            <span className="font-medium ml-1">{purchase.abKg} kg</span>
                            <span className="text-gray-400 ml-1">@ KES {purchase.abPricePerKg}</span>
                          </div>
                          <div>
                            <span className="text-yellow-600">C:</span>
                            <span className="font-medium ml-1">{purchase.cKg} kg</span>
                            <span className="text-gray-400 ml-1">@ KES {purchase.cPricePerKg}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleDownloadReceipt(purchase)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Download Receipt"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
