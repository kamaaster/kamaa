import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LayoutDashboard, Calendar, DollarSign, Users, Clock, Package, Truck, HandCoins, FileText, LogOut } from 'lucide-react'

const navItems = [
  { path: 'overview', label: 'Overview', icon: LayoutDashboard },
  { path: 'seasons', label: 'Season Management', icon: Calendar },
  { path: 'pricing', label: 'Pricing & Deductions', icon: DollarSign },
  { path: 'farmers', label: 'Farmer Registry', icon: Users },
  { path: 'schedule', label: 'Collection Schedule', icon: Clock },
  { path: 'batches', label: 'Batch Management', icon: Package },
  { path: 'deliveries', label: 'Deliveries', icon: Truck },
  { path: 'loans', label: 'Loans', icon: HandCoins },
  { path: 'settlement', label: 'Settlement', icon: FileText },
]

export default function ClerkLayout() {
  const { user, logout } = useAuth()
  
  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-green-700 to-green-800 text-white overflow-y-auto">
        <div className="p-6 border-b border-green-700">
          <h1 className="text-xl font-bold">Kirinyaga Coffee</h1>
          <p className="text-sm text-green-300 mt-1">Coop Clerk Portal</p>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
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
            <p className="font-medium">{user?.username || 'Clerk'}</p>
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
      <main className="ml-64 p-8">
        <Outlet />
      </main>
    </div>
  )
}
