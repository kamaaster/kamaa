import { useState, useEffect } from 'react'
import { getFarmerLoans, getFarmerCreditLimit, recordLoan } from '../../api/loans'
import { getAllFarmers } from '../../api/farmers'
import { getAllSeasons } from '../../api/seasons'
import { DollarSign, Search, Plus, AlertCircle, CheckCircle, XCircle, User } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import apiClient from '../../api/client'

export default function Loans() {
  const [loading, setLoading] = useState(false)
  const [seasons, setSeasons] = useState([])
  const [selectedSeason, setSelectedSeason] = useState('')
  const [searchFarmerId, setSearchFarmerId] = useState('')
  const [farmer, setFarmer] = useState(null)
  const [loans, setLoans] = useState([])
  const [creditLimit, setCreditLimit] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [newLoan, setNewLoan] = useState({ amount: '' })
  const [allFarmers, setAllFarmers] = useState([])

  useEffect(() => {
    fetchSeasons()
    fetchAllFarmers()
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

  const fetchAllFarmers = async () => {
    try {
      const response = await getAllFarmers()
      setAllFarmers(response.data || [])
    } catch (error) {
      console.error('Error fetching farmers:', error)
    }
  }

  const handleSearchFarmer = async () => {
    if (!searchFarmerId) {
      toast.error('Please enter a Farmer ID')
      return
    }
    
    setLoading(true)
    try {
      // Get farmer details
      const farmerRes = await apiClient.get(`/farmers/${searchFarmerId}`)
      setFarmer(farmerRes.data)
      
      // Get loans
      const loansRes = await getFarmerLoans(searchFarmerId, selectedSeason)
      setLoans(loansRes.data || [])
      
      // Get credit limit (returns a number)
      const creditRes = await getFarmerCreditLimit(searchFarmerId)
      const limit = typeof creditRes.data === 'number' ? creditRes.data : creditRes.data?.limit || 0
      
      // Calculate total approved loans for this season
      const totalApproved = (loansRes.data || []).reduce((sum, l) => {
        if (l.Status === 'APPROVED') {
          return sum + (l.Amount || 0)
        }
        return sum
      }, 0)
      
      setCreditLimit({
        limit: limit,
        available: Math.max(0, limit - totalApproved),
        totalUsed: totalApproved
      })
      
      toast.success(`Farmer ${searchFarmerId} found`)
    } catch (error) {
      console.error('Error searching farmer:', error)
      toast.error('Farmer not found')
      setFarmer(null)
      setLoans([])
      setCreditLimit(null)
    } finally {
      setLoading(false)
    }
  }

  const handleRecordLoan = async () => {
    if (!newLoan.amount || parseInt(newLoan.amount) <= 0) {
      toast.error('Please enter a valid loan amount')
      return
    }
    
    const amount = parseInt(newLoan.amount)
    
    if (creditLimit && amount > creditLimit.available) {
      toast.error(`Loan amount exceeds available credit limit of KES ${creditLimit.available.toLocaleString()}`)
      return
    }
    
    try {
      const response = await recordLoan({
        farmerID: searchFarmerId,
        seasonID: selectedSeason,
        amount: amount
      })
      toast.success(`Loan approved: KES ${amount.toLocaleString()}`)
      setShowModal(false)
      setNewLoan({ amount: '' })
      handleSearchFarmer()
    } catch (error) {
      console.error('Record loan error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Loan rejected - exceeds credit limit')
    }
  }

  const totalLoaned = loans.reduce((sum, l) => {
    if (l.Status === 'APPROVED') {
      return sum + (l.Amount || 0)
    }
    return sum
  }, 0)
  
  const totalRejected = loans.reduce((sum, l) => {
    if (l.Status === 'REJECTED') {
      return sum + (l.Amount || 0)
    }
    return sum
  }, 0)

  const outstandingBalance = totalLoaned // Since repayments not tracked

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loans Management</h1>
          <p className="text-gray-500 mt-1">Record and manage farmer loans</p>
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

      {/* Search Farmer */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold mb-4">Search Farmer</h2>
        <div className="flex gap-4">
          <input
            type="text"
            value={searchFarmerId}
            onChange={(e) => setSearchFarmerId(e.target.value.toUpperCase())}
            placeholder="Enter Farmer ID (e.g., F-001)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
            list="farmers-list"
          />
          <datalist id="farmers-list">
            {allFarmers.map(f => (
              <option key={f.farmerID} value={f.farmerID}>
                {f.name} - {f.farmerID}
              </option>
            ))}
          </datalist>
          <button
            onClick={handleSearchFarmer}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {farmer && (
        <>
          {/* Farmer Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{farmer.name}</h2>
                  <p className="text-gray-600">{farmer.farmerID}</p>
                  <p className="text-sm text-gray-500 mt-1">{farmer.phone} | {farmer.location}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="w-4 h-4" />
                Record Loan
              </button>
            </div>
          </div>

          {/* Credit Limit */}
          {creditLimit && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                Credit Information
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Credit Limit</p>
                  <p className="text-xl font-bold text-blue-600">KES {creditLimit.limit?.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">80% of lowest 3-season net payout</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Used</p>
                  <p className="text-xl font-bold text-orange-600">KES {creditLimit.totalUsed?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Available</p>
                  <p className="text-xl font-bold text-green-600">KES {creditLimit.available?.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {/* Loans Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
              <p className="text-sm text-gray-500">Total Loaned</p>
              <p className="text-2xl font-bold text-green-600">KES {totalLoaned.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
              <p className="text-sm text-gray-500">Rejected</p>
              <p className="text-2xl font-bold text-red-600">KES {totalRejected.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
              <p className="text-sm text-gray-500">Outstanding Balance</p>
              <p className="text-2xl font-bold text-red-600">KES {outstandingBalance.toLocaleString()}</p>
            </div>
          </div>

          {/* Loans History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 bg-gray-50 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Loan History</h2>
            </div>
            {loans.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-gray-500">No loans recorded for this farmer</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium text-gray-600">Loan ID</th>
                      <th className="text-left p-3 text-sm font-medium text-gray-600">Date</th>
                      <th className="text-left p-3 text-sm font-medium text-gray-600">Amount</th>
                      <th className="text-left p-3 text-sm font-medium text-gray-600">Status</th>
                      <th className="text-left p-3 text-sm font-medium text-gray-600">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((loan, idx) => (
                      <tr key={idx} className="border-t border-gray-100">
                        <td className="p-3 text-xs font-mono text-gray-500">{loan.LoanID?.slice(0, 16)}...</td>
                        <td className="p-3 text-gray-700">
                          {loan.IssuedAt ? new Date(parseInt(loan.IssuedAt) * 1000).toLocaleDateString() : '—'}
                        </td>
                        <td className="p-3 font-semibold text-gray-900">KES {loan.Amount?.toLocaleString()}</td>
                        <td className="p-3">
                          {loan.Status === 'APPROVED' ? (
                            <span className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="w-4 h-4" />
                              Approved
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-600 text-sm">
                              <XCircle className="w-4 h-4" />
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-sm text-gray-500">{loan.Reason || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Record Loan Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Record Loan</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Farmer</label>
                <p className="p-2 bg-gray-100 rounded-lg">{farmer?.name} ({farmer?.farmerID})</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Season</label>
                <p className="p-2 bg-gray-100 rounded-lg">{selectedSeason}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount (KES)</label>
                <input
                  type="number"
                  value={newLoan.amount}
                  onChange={(e) => setNewLoan({ amount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter amount"
                />
              </div>
              {creditLimit && parseInt(newLoan.amount) > creditLimit.available && (
                <p className="text-red-600 text-sm">Amount exceeds available credit limit of KES {creditLimit.available.toLocaleString()}!</p>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleRecordLoan} className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                Record Loan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
