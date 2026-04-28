import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import FarmerLayout from './layouts/FarmerLayout'
import ClerkLayout from './layouts/ClerkLayout'
import MillLayout from './layouts/MillLayout'
import BuyerLayout from './layouts/BuyerLayout'
import BatchHistory from './pages/mill/BatchHistory'
import CertifyBatch from './pages/mill/CertifyBatch'

// Farmer Pages
import FarmerOverview from './pages/farmer/Overview'
import FarmerMyDeliveries from './pages/farmer/MyDeliveries'
import FarmerMyBatches from './pages/farmer/MyBatches'
import FarmerTrackBatch from './pages/farmer/TrackBatch'
import FarmerEarnings from './pages/farmer/Earnings'
import FarmerFactoryStats from './pages/farmer/FactoryStats'
import FarmerBlockchainRecord from './pages/farmer/BlockchainRecord'

// Clerk Pages
import ClerkOverview from './pages/clerk/Overview'
import ClerkSeasonManagement from './pages/clerk/SeasonManagement'
import ClerkPricing from './pages/clerk/Pricing'
import ClerkFarmerRegistry from './pages/clerk/FarmerRegistry'
import ClerkSchedule from './pages/clerk/Schedule'
import ClerkBatchManagement from './pages/clerk/BatchManagement'
import ClerkDeliveries from './pages/clerk/Deliveries'
import ClerkLoans from './pages/clerk/Loans'
import ClerkSettlement from './pages/clerk/Settlement'
import ClerkAuditLog from './pages/clerk/AuditLog'

// Mill Pages
import MillOverview from './pages/mill/Overview'
import MillIncomingBatches from './pages/mill/IncomingBatches'
import MillProcessingFloor from './pages/mill/ProcessingFloor'
import MillGradingCertification from './pages/mill/GradingCertification'
import MillAuditLog from './pages/mill/AuditLog'

// Buyer Pages
import BuyerOverview from './pages/buyer/Overview'
import BuyerAvailableBatches from './pages/buyer/AvailableBatches'
import BuyerMyOffers from './pages/buyer/MyOffers'
import BuyerPurchaseHistory from './pages/buyer/PurchaseHistory'
import BuyerAuditLog from './pages/buyer/AuditLog'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          {/* Farmer Routes */}
          <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="overview" />} />
            <Route path="overview" element={<FarmerOverview />} />
            <Route path="deliveries" element={<FarmerMyDeliveries />} />
            <Route path="batches" element={<FarmerMyBatches />} />
            <Route path="track/:batchId" element={<FarmerTrackBatch />} />
            <Route path="earnings" element={<FarmerEarnings />} />
            <Route path="stats" element={<FarmerFactoryStats />} />
            <Route path="blockchain" element={<FarmerBlockchainRecord />} />
          </Route>
          
          {/* Clerk Routes */}
          <Route path="/clerk" element={<ProtectedRoute allowedRoles={['clerk']}><ClerkLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="overview" />} />
            <Route path="overview" element={<ClerkOverview />} />
            <Route path="seasons" element={<ClerkSeasonManagement />} />
            <Route path="pricing" element={<ClerkPricing />} />
            <Route path="farmers" element={<ClerkFarmerRegistry />} />
            <Route path="schedule" element={<ClerkSchedule />} />
            <Route path="batches" element={<ClerkBatchManagement />} />
            <Route path="deliveries" element={<ClerkDeliveries />} />
            <Route path="loans" element={<ClerkLoans />} />
            <Route path="settlement" element={<ClerkSettlement />} />
            <Route path="audit" element={<ClerkAuditLog />} />
          </Route>
          
          {/* Mill Routes */}
          <Route path="/mill" element={<ProtectedRoute allowedRoles={['operator']}><MillLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="overview" />} />
            <Route path="overview" element={<MillOverview />} />
            <Route path="incoming" element={<MillIncomingBatches />} />
            <Route path="processing" element={<MillProcessingFloor />} />
            <Route path="grading" element={<MillGradingCertification />} />
            <Route path="audit" element={<MillAuditLog />} />
            <Route path="batch-history/:batchId" element={<BatchHistory />} />
            <Route path="certify/:batchId" element={<CertifyBatch />} />
          </Route>
          
          {/* Buyer Routes */}
          <Route path="/buyer" element={<ProtectedRoute allowedRoles={['agent']}><BuyerLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="overview" />} />
            <Route path="overview" element={<BuyerOverview />} />
            <Route path="available" element={<BuyerAvailableBatches />} />
            <Route path="offers" element={<BuyerMyOffers />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
