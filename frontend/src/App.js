import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import './i18n';

// Pages
import Login from './pages/Login';

// Coop pages
import CoopDashboard from './pages/coop/CoopDashboard';
import SeasonManagement from './pages/coop/SeasonManagement';
import FarmerRegistry from './pages/coop/FarmerRegistry';
import Pricing from './pages/coop/Pricing';
import BatchManagement from './pages/coop/BatchManagement';
import CollectionSchedule from './pages/coop/CollectionSchedule';
import Deliveries from './pages/coop/Deliveries';
import Loans from './pages/coop/Loans';
import Settlement from './pages/coop/Settlement';

// Mill pages
import MillDashboard from './pages/mill/MillDashboard';
import IncomingBatches from './pages/mill/IncomingBatches';
import ProcessingFloor from './pages/mill/ProcessingFloor';
import Grading from './pages/mill/Grading';

// Buyer pages
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import AvailableBatches from './pages/buyer/AvailableBatches';
import MyOffers from './pages/buyer/MyOffers';
import Purchased from './pages/buyer/Purchased';

// Farmer pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import MyProfile from './pages/farmer/MyProfile';
import MyDeliveries from './pages/farmer/MyDeliveries';
import FactoryStats from './pages/farmer/FactoryStats';
import MyEarnings from './pages/farmer/MyEarnings';
import FarmerCollectionSchedule from './pages/farmer/CollectionSchedule';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" />} />

          {/* Coop Clerk Routes */}
          <Route path="/coop" element={<ProtectedRoute allowedRoles={['clerk']}><CoopDashboard /></ProtectedRoute>} />
          <Route path="/coop/seasons" element={<ProtectedRoute allowedRoles={['clerk']}><SeasonManagement /></ProtectedRoute>} />
          <Route path="/coop/farmers" element={<ProtectedRoute allowedRoles={['clerk']}><FarmerRegistry /></ProtectedRoute>} />
          <Route path="/coop/pricing" element={<ProtectedRoute allowedRoles={['clerk']}><Pricing /></ProtectedRoute>} />
          <Route path="/coop/batches" element={<ProtectedRoute allowedRoles={['clerk']}><BatchManagement /></ProtectedRoute>} />
          <Route path="/coop/schedule" element={<ProtectedRoute allowedRoles={['clerk']}><CollectionSchedule /></ProtectedRoute>} />
          <Route path="/coop/deliveries" element={<ProtectedRoute allowedRoles={['clerk']}><Deliveries /></ProtectedRoute>} />
          <Route path="/coop/loans" element={<ProtectedRoute allowedRoles={['clerk']}><Loans /></ProtectedRoute>} />
          <Route path="/coop/settlement" element={<ProtectedRoute allowedRoles={['clerk']}><Settlement /></ProtectedRoute>} />

          {/* Mill Operator Routes */}
          <Route path="/mill" element={<ProtectedRoute allowedRoles={['operator']}><MillDashboard /></ProtectedRoute>} />
          <Route path="/mill/incoming" element={<ProtectedRoute allowedRoles={['operator']}><IncomingBatches /></ProtectedRoute>} />
          <Route path="/mill/processing" element={<ProtectedRoute allowedRoles={['operator']}><ProcessingFloor /></ProtectedRoute>} />
          <Route path="/mill/grading" element={<ProtectedRoute allowedRoles={['operator']}><Grading /></ProtectedRoute>} />

          {/* Buyer Agent Routes */}
          <Route path="/buyer" element={<ProtectedRoute allowedRoles={['agent']}><BuyerDashboard /></ProtectedRoute>} />
          <Route path="/buyer/available" element={<ProtectedRoute allowedRoles={['agent']}><AvailableBatches /></ProtectedRoute>} />
          <Route path="/buyer/offers" element={<ProtectedRoute allowedRoles={['agent']}><MyOffers /></ProtectedRoute>} />
          <Route path="/buyer/purchased" element={<ProtectedRoute allowedRoles={['agent']}><Purchased /></ProtectedRoute>} />

          {/* Farmer Routes */}
          <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/farmer/profile" element={<ProtectedRoute allowedRoles={['farmer']}><MyProfile /></ProtectedRoute>} />
          <Route path="/farmer/deliveries" element={<ProtectedRoute allowedRoles={['farmer']}><MyDeliveries /></ProtectedRoute>} />
          <Route path="/farmer/stats" element={<ProtectedRoute allowedRoles={['farmer']}><FactoryStats /></ProtectedRoute>} />
          <Route path="/farmer/earnings" element={<ProtectedRoute allowedRoles={['farmer']}><MyEarnings /></ProtectedRoute>} />
          <Route path="/farmer/schedule" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerCollectionSchedule /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
