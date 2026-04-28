import { useState, useEffect } from 'react'
import { getAllFarmers, registerFarmer, getFarmerById } from '../../api/farmers'
import { Plus, Search, User, Phone, MapPin, Calendar, Hash, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function FarmerRegistry() {
  const [farmers, setFarmers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedFarmer, setSelectedFarmer] = useState(null)
  const [newFarmer, setNewFarmer] = useState({
    name: '',
    phone: '',
    location: '',
    memberSince: new Date().toISOString().split('T')[0]
  })
  const [generatedId, setGeneratedId] = useState(null)
  const [registering, setRegistering] = useState(false)

  useEffect(() => {
    fetchFarmers()
  }, [])

  const fetchFarmers = async () => {
    try {
      const response = await getAllFarmers()
      setFarmers(response.data || [])
    } catch (error) {
      console.error('Error fetching farmers:', error)
      setFarmers([])
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    if (!newFarmer.name || !newFarmer.phone || !newFarmer.location) {
      toast.error('Please fill all required fields')
      return
    }
    
    setRegistering(true)
    try {
      const response = await registerFarmer(newFarmer)
      const farmerId = response.data?.farmerID || response.data?.id
      setGeneratedId(farmerId)
      toast.success(`Farmer registered successfully with ID: KES {farmerId}`)
      
      // Reset form after 2 seconds
      setTimeout(() => {
        setShowModal(false)
        setNewFarmer({ name: '', phone: '', location: '', memberSince: new Date().toISOString().split('T')[0] })
        setGeneratedId(null)
        fetchFarmers()
        setRegistering(false)
      }, 2000)
    } catch (error) {
      console.error('Registration error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to register farmer')
      setRegistering(false)
    }
  }

  const handleViewFarmer = async (id) => {
    try {
      const response = await getFarmerById(id)
      setSelectedFarmer(response.data)
    } catch (error) {
      const farmer = farmers.find(f => f.id === id || f.farmerID === id)
      setSelectedFarmer(farmer)
    }
  }

  const filteredFarmers = farmers.filter(f => {
    const farmerId = f.id || f.farmerID
    const farmerName = f.name || f.farmerName
    const farmerPhone = f.phone
    return (
      farmerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmerId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmerPhone?.includes(searchTerm)
    )
  })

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
          <h1 className="text-2xl font-bold text-gray-900">Farmer Registry</h1>
          <p className="text-gray-500 mt-1">Manage cooperative farmers</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Register New Farmer
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, ID, or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
          />
        </div>
      </div>

      {/* Farmers Grid */}
      {filteredFarmers.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Farmers Found</h3>
          <p className="text-gray-500 mt-1">Click "Register New Farmer" to add farmers to the cooperative</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFarmers.map((farmer) => {
            const farmerId = farmer.id || farmer.farmerID
            const farmerName = farmer.name || farmer.farmerName
            return (
              <div 
                key={farmerId} 
                onClick={() => handleViewFarmer(farmerId)}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{farmerName}</h3>
                      <p className="text-sm text-green-600 font-mono">{farmerId}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm border-t pt-3 mt-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{farmer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{farmer.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Member since: {farmer.memberSince}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Register Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Register New Farmer</h2>
              <button 
                onClick={() => {
                  setShowModal(false)
                  setGeneratedId(null)
                  setNewFarmer({ name: '', phone: '', location: '', memberSince: new Date().toISOString().split('T')[0] })
                }} 
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {generatedId ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Registration Successful!</h3>
                <p className="text-sm text-gray-500 mb-3">Farmer has been registered with ID:</p>
                <div className="bg-green-50 rounded-lg p-3 mb-4">
                  <code className="text-xl font-bold text-green-700">{generatedId}</code>
                </div>
                <p className="text-xs text-gray-400">This ID will be used for deliveries, loans, and earnings tracking</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={newFarmer.name}
                      onChange={(e) => setNewFarmer({ ...newFarmer, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      value={newFarmer.phone}
                      onChange={(e) => setNewFarmer({ ...newFarmer, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 0712345678"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                    <input
                      type="text"
                      value={newFarmer.location}
                      onChange={(e) => setNewFarmer({ ...newFarmer, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., Kirinyaga Central"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                    <input
                      type="date"
                      value={newFarmer.memberSince}
                      onChange={(e) => setNewFarmer({ ...newFarmer, memberSince: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {registering ? 'Registering...' : 'Register Farmer'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Farmer Details Modal */}
      {selectedFarmer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Farmer Details</h2>
              <button onClick={() => setSelectedFarmer(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selectedFarmer.name || selectedFarmer.farmerName}</p>
                  <p className="text-sm text-green-600 font-mono">{selectedFarmer.id || selectedFarmer.farmerID}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone:</span>
                  <span className="font-medium">{selectedFarmer.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-medium">{selectedFarmer.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Member Since:</span>
                  <span className="font-medium">{selectedFarmer.memberSince}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedFarmer(null)}
              className="w-full mt-6 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
