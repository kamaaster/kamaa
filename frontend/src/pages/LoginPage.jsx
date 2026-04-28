import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Coffee, Shield, Zap, Hexagon, Lock, ChevronRight, Users, Award, Truck, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(username, password)
    } finally {
      setLoading(false)
    }
  }

  const accounts = [
    { role: 'Farmer', username: 'F-001', password: '0714364135', icon: Users },
    { role: 'Coop Clerk', username: 'coop_clerk', password: 'CoopClerk@2024', icon: CheckCircle },
    { role: 'Mill Operator', username: 'mill_operator', password: 'MillOp@2024', icon: Truck },
    { role: 'Buyer Agent', username: 'buyer_agent', password: 'BuyerAg@2024', icon: Award },
  ]

  return (
    <div className="min-h-screen relative flex flex-col lg:flex-row items-stretch overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/adult-harvesting-coffee.jpg"
          alt="Coffee farmer harvesting cherries"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        <div className="absolute inset-0 bg-green-700/20 mix-blend-overlay" />
      </div>

      {/* Left branding panel */}
      <div className="relative z-10 hidden lg:flex flex-col justify-between flex-1 p-14 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-3"
        >
          <div className="p-2.5 bg-green-500/20 backdrop-blur-sm border border-green-400/30 rounded-2xl">
            <Coffee className="w-7 h-7 text-green-400" />
          </div>
          <span className="text-2xl font-bold text-white tracking-wide">Coffee Supply Chain</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="space-y-6"
        >
          <h1 className="text-5xl xl:text-6xl font-bold text-white leading-[1.1]">
            Immutable Trust<br />
            <span className="text-green-400">Farm to Sale.</span>
          </h1>
          <p className="text-lg text-white/70 leading-relaxed max-w-md">
            Empowering Kenyan coffee cooperatives with enterprise-grade blockchain traceability — from cherry harvest to sale.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            {[
              { icon: Shield, label: 'Tamper-proof Records' },
              { icon: Zap, label: 'Real-time Tracking' },
              { icon: Hexagon, label: 'Consortium Network' },
              { icon: Lock, label: 'Cryptographic Audit' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-500/20 border border-green-400/30 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-green-400" />
                </div>
                <span className="text-sm text-white/80 font-medium">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-xs text-white/40"
        >
          © 2026 Coffee Supply Chain Cooperative Platform · Kenya
        </motion.p>
      </div>

      {/* Right login panel */}
      <div className="relative z-10 flex items-center justify-center w-full lg:w-[480px] min-h-screen lg:min-h-0 p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="w-full max-w-sm sm:max-w-md"
        >
          <div className="bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/40">

            {/* Logo - visible on mobile */}
            <div className="flex flex-col items-center gap-2 mb-6 sm:mb-8 lg:hidden">
              <div className="p-3 bg-green-500/20 rounded-2xl border border-green-400/30">
                <Coffee className="w-7 h-7 sm:w-8 sm:h-8 text-green-400" />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-white tracking-wide">Coffee Supply Chain</span>
              <p className="text-white/50 text-xs sm:text-sm text-center">Blockchain Coffee Supply Chain — Kenya</p>
            </div>

            <div className="mb-5 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">Welcome Back</h2>
              <p className="text-white/60 text-xs sm:text-sm">Sign in to access your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">
                  Username
                </label>
                <input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  className="w-full px-4 py-3 sm:py-3.5 bg-white/10 border border-white/15 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-green-500/60 focus:border-green-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 sm:py-3.5 bg-white/10 border border-white/15 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-green-500/60 focus:border-green-500/50 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 sm:py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white rounded-xl font-bold text-sm sm:text-base transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-900/40 mt-2"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Login <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </form>

            {/* Accounts Section */}
            <div className="mt-6 pt-3">
              <p className="text-center text-white/50 text-xs mb-3">Accounts</p>
              <div className="grid grid-cols-2 gap-2">
                {accounts.map((account) => (
                  <button
                    key={account.role}
                    onClick={() => {
                      setUsername(account.username)
                      setPassword(account.password)
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white bg-green-600/50 hover:bg-green-700/60 transition-colors text-left border border-green-500/30"
                  >
                    <account.icon className="w-3 h-3" />
                    <span>{account.role}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom feature badges - visible on mobile */}
            <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 gap-2 lg:hidden">
              {[
                { icon: Shield, label: 'Tamper-proof Records' },
                { icon: Zap, label: 'Real-time Tracking' },
                { icon: Hexagon, label: 'Consortium Network' },
                { icon: Lock, label: 'Cryptographic Audit' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-green-500/20 border border-green-400/30 flex items-center justify-center shrink-0">
                    <Icon className="w-3 h-3 text-green-400" />
                  </div>
                  <span className="text-xs text-white/70 font-medium">{label}</span>
                </div>
              ))}
            </div>

            <p className="text-center text-xs text-white/30 mt-4">
              Powered by Hyperledger Fabric · All records immutable on blockchain
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
