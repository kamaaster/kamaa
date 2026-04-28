import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'
import { login as loginApi } from '../api/auth'

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    const mspId = localStorage.getItem('mspId')
    const farmerId = localStorage.getItem('farmerId')
    const farmerName = localStorage.getItem('farmerName')
    
    if (token && role) {
      setUser({ token, role, mspId, farmerId, farmerName })
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    try {
      const response = await loginApi({ username, password })
      const { token, role, mspId } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      if (mspId) localStorage.setItem('mspId', mspId)
      
      let farmerId = null
      let farmerName = null
      
      // For farmer role, fetch the farmer's name
      if (role === 'farmer') {
        farmerId = username
        localStorage.setItem('farmerId', farmerId)
        
        // Fetch farmer name using the token
        try {
          const farmerRes = await axios.get(`http://localhost:3001/api/farmers/${farmerId}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          farmerName = farmerRes.data.name
          localStorage.setItem('farmerName', farmerName)
        } catch (e) {
          console.error('Error fetching farmer name:', e)
          farmerName = farmerId
        }
      }
      
      const userData = { token, role, mspId, farmerId, farmerName }
      setUser(userData)
      
      // Show welcome message with name if available
      const displayName = farmerName || username
      toast.success(`Welcome back, ${displayName}!`)
      
      const roleMap = { farmer: '/farmer', clerk: '/clerk', operator: '/mill', agent: '/buyer' }
      navigate(roleMap[role] || '/login')
      
      return response
    } catch (error) {
      console.error('Login error:', error.response?.data)
      toast.error(error.response?.data?.message || 'Login failed')
      throw error
    }
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const value = { user, login, logout, loading }
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
