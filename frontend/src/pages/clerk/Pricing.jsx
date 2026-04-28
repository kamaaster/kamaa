import { useState, useEffect } from 'react'
import { setFloorPrice, setDeductionRates, getFloorPrice, getDeductionRates } from '../../api/pricing'
import { getAllSeasons } from '../../api/seasons'
import { DollarSign, Percent, Save, CheckCircle, AlertCircle, History, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Pricing() {
  const [loading, setLoading] = useState(true)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [floorPrices, setFloorPrices] = useState({
    aaPrice: '',
    abPrice: '',
    cPrice: ''
  })
  const [deductions, setDeductions] = useState({
    millingPct: '',
    levyPct: ''
  })
  const [currentPrices, setCurrentPrices] = useState(null)
  const [currentDeductions, setCurrentDeductions] = useState(null)
  const [isPricesSet, setIsPricesSet] = useState(false)
  const [isDeductionsSet, setIsDeductionsSet] = useState(false)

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
      fetchCurrentPricing()
    }
  }, [selectedSeason])

  const fetchCurrentPricing = async () => {
    try {
      const floorRes = await getFloorPrice(selectedSeason)
      if (floorRes.data && (floorRes.data.aaPriceFloor > 0 || floorRes.data.aaPrice > 0)) {
        const aa = floorRes.data.aaPriceFloor || floorRes.data.aaPrice || 0
        const ab = floorRes.data.abPriceFloor || floorRes.data.abPrice || 0
        const c = floorRes.data.cPriceFloor || floorRes.data.cPrice || 0
        setCurrentPrices({ aaPrice: aa, abPrice: ab, cPrice: c })
        setFloorPrices({ aaPrice: aa, abPrice: ab, cPrice: c })
        setIsPricesSet(true)
      } else {
        setCurrentPrices(null)
        setIsPricesSet(false)
      }
    } catch (error) {
      setCurrentPrices(null)
      setIsPricesSet(false)
    }

    try {
      const dedRes = await getDeductionRates(selectedSeason)
      if (dedRes.data && (dedRes.data.millingPct > 0 || dedRes.data.levyPct > 0)) {
        setCurrentDeductions({ millingPct: dedRes.data.millingPct, levyPct: dedRes.data.levyPct })
        setDeductions({ millingPct: dedRes.data.millingPct, levyPct: dedRes.data.levyPct })
        setIsDeductionsSet(true)
      } else {
        setCurrentDeductions(null)
        setIsDeductionsSet(false)
      }
    } catch (error) {
      setCurrentDeductions(null)
      setIsDeductionsSet(false)
    }
  }

  const handleSetFloorPrices = async () => {
    const aa = parseInt(floorPrices.aaPrice)
    const ab = parseInt(floorPrices.abPrice)
    const c = parseInt(floorPrices.cPrice)
    
    if (isNaN(aa) || isNaN(ab) || isNaN(c)) {
      toast.error('Please enter valid prices for all grades')
      return
    }
    
    try {
      await setFloorPrice({
        seasonID: selectedSeason,
        aaPrice: aa,
        abPrice: ab,
        cPrice: c
      })
      toast.success('Floor prices set successfully')
      fetchCurrentPricing()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set floor prices')
    }
  }

  const handleSetDeductions = async () => {
    const milling = parseInt(deductions.millingPct)
    const levy = parseInt(deductions.levyPct)
    
    if (isNaN(milling) || isNaN(levy)) {
      toast.error('Please enter valid deduction rates')
      return
    }
    
    try {
      await setDeductionRates({
        seasonID: selectedSeason,
        millingPct: milling,
        levyPct: levy
      })
      toast.success('Deduction rates set successfully')
      fetchCurrentPricing()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set deduction rates')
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
          <h1 className="text-2xl font-bold text-gray-900">Pricing & Deductions</h1>
          <p className="text-gray-500 mt-1">Set floor prices and deduction rates for each season</p>
        </div>
        {seasons.length > 0 && (
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            {seasons.map(season => (
              <option key={season.seasonID || season.id} value={season.seasonID || season.id}>
                Season {season.seasonID || season.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Warning if already set */}
      {(isPricesSet || isDeductionsSet) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-yellow-800 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {isPricesSet && isDeductionsSet 
              ? 'Both floor prices and deduction rates have already been set and cannot be changed.'
              : isPricesSet 
                ? 'Floor prices have already been set and cannot be changed.'
                : 'Deduction rates have already been set and cannot be changed.'
            }
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Set Floor Prices Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold">Set Floor Prices</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">AA Grade (KES/kg)</label>
              <input
                type="number"
                value={floorPrices.aaPrice}
                onChange={(e) => setFloorPrices({ ...floorPrices, aaPrice: e.target.value })}
                disabled={isPricesSet}
                className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-100"
                placeholder="Enter AA price"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">AB Grade (KES/kg)</label>
              <input
                type="number"
                value={floorPrices.abPrice}
                onChange={(e) => setFloorPrices({ ...floorPrices, abPrice: e.target.value })}
                disabled={isPricesSet}
                className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-100"
                placeholder="Enter AB price"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">C Grade (KES/kg)</label>
              <input
                type="number"
                value={floorPrices.cPrice}
                onChange={(e) => setFloorPrices({ ...floorPrices, cPrice: e.target.value })}
                disabled={isPricesSet}
                className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-100"
                placeholder="Enter C price"
              />
            </div>
            {!isPricesSet && (
              <button
                onClick={handleSetFloorPrices}
                className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Save className="w-4 h-4" />
                Set Floor Prices
              </button>
            )}
            {isPricesSet && (
              <div className="text-center text-sm text-green-600 mt-2">
                ✓ Floor prices have been set
              </div>
            )}
          </div>
        </div>

        {/* Set Deduction Rates Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Percent className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold">Set Deduction Rates</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Milling Fee (%)</label>
              <input
                type="number"
                value={deductions.millingPct}
                onChange={(e) => setDeductions({ ...deductions, millingPct: e.target.value })}
                disabled={isDeductionsSet}
                className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-100"
                placeholder="Enter milling percentage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Levy Fee (%)</label>
              <input
                type="number"
                value={deductions.levyPct}
                onChange={(e) => setDeductions({ ...deductions, levyPct: e.target.value })}
                disabled={isDeductionsSet}
                className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-100"
                placeholder="Enter levy percentage"
              />
            </div>
            {!isDeductionsSet && (
              <button
                onClick={handleSetDeductions}
                className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Save className="w-4 h-4" />
                Set Deduction Rates
              </button>
            )}
            {isDeductionsSet && (
              <div className="text-center text-sm text-green-600 mt-2">
                ✓ Deduction rates have been set
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Posted Values - History Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-green-600" />
            <h2 className="font-semibold text-gray-900">Posted Values</h2>
            <span className="text-xs text-gray-400">Season {selectedSeason}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {/* Floor Prices Posted */}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-4 h-4 text-green-600" />
              <h3 className="font-medium text-gray-900">Floor Prices</h3>
              {currentPrices ? (
                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">Set</span>
              ) : (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">Not set</span>
              )}
            </div>
            {currentPrices ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">AA Grade:</span>
                  <span className="font-semibold text-green-700">KES {currentPrices.aaPrice}/kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">AB Grade:</span>
                  <span className="font-semibold text-green-700">KES {currentPrices.abPrice}/kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">C Grade:</span>
                  <span className="font-semibold text-green-700">KES {currentPrices.cPrice}/kg</span>
                </div>
                {isPricesSet && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-600" />
                      Set on {new Date().toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No floor prices set yet</p>
            )}
          </div>

          {/* Deduction Rates Posted */}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Percent className="w-4 h-4 text-blue-600" />
              <h3 className="font-medium text-gray-900">Deduction Rates</h3>
              {currentDeductions ? (
                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">Set</span>
              ) : (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">Not set</span>
              )}
            </div>
            {currentDeductions ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Milling Fee:</span>
                  <span className="font-semibold text-blue-700">{currentDeductions.millingPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Levy Fee:</span>
                  <span className="font-semibold text-blue-700">{currentDeductions.levyPct}%</span>
                </div>
                {isDeductionsSet && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-600" />
                      Set on {new Date().toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No deduction rates set yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
