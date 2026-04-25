import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import CoopLayout   from './components/CoopLayout';
import MillLayout   from './components/MillLayout';
import BuyerLayout  from './components/BuyerLayout';
import FarmerLayout from './components/FarmerLayout';
import CoopDashboard     from './pages/coop/CoopDashboard';
import SeasonManagement  from './pages/coop/SeasonManagement';
import Pricing           from './pages/coop/Pricing';
import FarmerRegistry    from './pages/coop/FarmerRegistry';
import CollectionSchedule from './pages/coop/CollectionSchedule';
import BatchManagement   from './pages/coop/BatchManagement';
import Deliveries        from './pages/coop/Deliveries';
import Loans             from './pages/coop/Loans';
import Settlement        from './pages/coop/Settlement';
import MillDashboard    from './pages/mill/MillDashboard';
import IncomingBatches  from './pages/mill/IncomingBatches';
import ProcessingFloor  from './pages/mill/ProcessingFloor';
import Grading          from './pages/mill/Grading';
import BuyerDashboard    from './pages/buyer/BuyerDashboard';
import AvailableBatches  from './pages/buyer/AvailableBatches';
import MyOffers          from './pages/buyer/MyOffers';
import FarmerDashboard   from './pages/farmer/FarmerDashboard';
import MyDeliveries      from './pages/farmer/MyDeliveries';
import MyBatches         from './pages/farmer/MyBatches';
import TrackBatch        from './pages/farmer/TrackBatch';
import MyEarnings        from './pages/farmer/MyEarnings';
import FarmerSchedule    from './pages/farmer/CollectionSchedule';

function ProtectedRoute({ children, allowedRoles }) {
  const { auth } = useAuth();
  if (!auth) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(auth.role)) return <Navigate to="/login" replace />;
  return children;
}

function RoleRedirect() {
  const { auth } = useAuth();
  if (!auth) return <Navigate to="/login" replace />;
  if (auth.role === 'clerk')    return <Navigate to="/coop" replace />;
  if (auth.role === 'operator') return <Navigate to="/mill" replace />;
  if (auth.role === 'agent')    return <Navigate to="/buyer" replace />;
  if (auth.role === 'farmer')   return <Navigate to="/farmer" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/coop" element={<ProtectedRoute allowedRoles={['clerk']}><CoopLayout /></ProtectedRoute>}>
            <Route index element={<CoopDashboard />} />
            <Route path="seasons"    element={<SeasonManagement />} />
            <Route path="pricing"    element={<Pricing />} />
            <Route path="farmers"    element={<FarmerRegistry />} />
            <Route path="schedules"  element={<CollectionSchedule />} />
            <Route path="batches"    element={<BatchManagement />} />
            <Route path="deliveries" element={<Deliveries />} />
            <Route path="loans"      element={<Loans />} />
            <Route path="settlement" element={<Settlement />} />
          </Route>
          <Route path="/mill" element={<ProtectedRoute allowedRoles={['operator']}><MillLayout /></ProtectedRoute>}>
            <Route index element={<MillDashboard />} />
            <Route path="incoming"   element={<IncomingBatches />} />
            <Route path="processing" element={<ProcessingFloor />} />
            <Route path="grading"    element={<Grading />} />
          </Route>
          <Route path="/buyer" element={<ProtectedRoute allowedRoles={['agent']}><BuyerLayout /></ProtectedRoute>}>
            <Route index element={<BuyerDashboard />} />
            <Route path="available" element={<AvailableBatches />} />
            <Route path="offers"    element={<MyOffers />} />
          </Route>
          <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerLayout /></ProtectedRoute>}>
            <Route index element={<FarmerDashboard />} />
            <Route path="deliveries" element={<MyDeliveries />} />
            <Route path="batches"    element={<MyBatches />} />
            <Route path="track"      element={<TrackBatch />} />
            <Route path="earnings"   element={<MyEarnings />} />
            <Route path="schedule"   element={<FarmerSchedule />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
