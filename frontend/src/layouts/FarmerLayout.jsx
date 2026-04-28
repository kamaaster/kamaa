import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LayoutDashboard, Package, TrendingUp, DollarSign, BarChart3, FileText, LogOut, Menu, X, Coffee } from 'lucide-react'

const navItems = [
  { path: 'overview', label: 'Overview', icon: LayoutDashboard },
  { path: 'deliveries', label: 'My Deliveries', icon: Package },
  { path: 'batches', label: 'My Batches', icon: TrendingUp },
  { path: 'earnings', label: 'Earnings', icon: DollarSign },
  { path: 'stats', label: 'Factory Stats', icon: BarChart3 },
  { path: 'blockchain', label: 'Blockchain Record', icon: FileText },
]

export default function FarmerLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const farmerName = user?.farmerName || user?.farmerId || 'Farmer'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-green-700 text-white z-20 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Coffee className="w-6 h-6" />
          <span className="font-semibold">Kirinyaga Coffee</span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1">
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-green-700 to-green-800 text-white z-40
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-green-700">
          <div className="flex items-center gap-2">
            <Coffee className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Kirinyaga Coffee</h1>
              <p className="text-xs text-green-300">Farmer Portal</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-green-700 text-white' 
                    : 'text-green-200 hover:bg-green-700 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-green-700">
          <div className="mb-3 px-2">
            <p className="text-sm text-green-300">Logged in as</p>
            <p className="font-medium truncate">{farmerName}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-green-200 hover:bg-green-700 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}
