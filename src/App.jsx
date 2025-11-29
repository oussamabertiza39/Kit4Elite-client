import React from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  useLocation, 
  useNavigate, 
  Navigate 
} from 'react-router-dom';

import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartSidebar from './components/layout/CartSidebar';
import TextureOverlay from './components/ui/TextureOverlay';
import Loader from './components/ui/Loader'; // Assuming you have this

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserProfile from './pages/UserProfile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AllProducts from './pages/AllProducts';
import ProductDetails from './pages/ProductDetails';
import AllLeagues from './pages/AllLeagues';
import TeamDetails from './pages/TeamDetails';
import LeagueDetails from './pages/LeagueDetails';
import Checkout from './pages/Checkout';
import OrderDetails from './pages/OrderDetails';
import MyOrders from './pages/MyOrders';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLeaguesTeams from './pages/admin/AdminLeaguesTeams';

// Error Pages
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// --- ROUTE GUARDS ---

// 1. Public Route (Redirects to Home if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  if (user) return <Navigate to="/" replace />;
  return children;
};

// 2. Protected Route (Redirects to Login if NOT logged in)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// 3. Admin Route (Redirects to Unauthorized if not Admin)
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  
  // CHANGE THIS BLOCK:
  // Old: if (!user) return <Navigate to="/login" replace />;
  // New: If not logged in OR not admin, send to Unauthorized (Access Denied)
  if (!user || !user.isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// --- MAIN LAYOUT COMPONENT ---
const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Define paths where Navbar/Footer/CartSidebar should be hidden
  const isAuthPage = ['/login', '/register', '/unauthorized'].includes(location.pathname);
  const isAdminPage = location.pathname.startsWith('/admin');
  const isErrorPage = location.pathname === '/404'; // Optional, handled by catch-all usually

  // Hide public layout elements on Auth pages, Admin pages, or Error pages
  const shouldHidePublicLayout = isAuthPage || isAdminPage || isErrorPage;

  const handleHomeClick = () => navigate('/');
  const handleTeamClick = (team) => {
    const teamId = team._id || team.id;
    navigate('/team/' + teamId);
  };

  return (
    <>
      {!shouldHidePublicLayout && <Navbar onHomeClick={handleHomeClick} onTeamClick={handleTeamClick} />}
      {!shouldHidePublicLayout && <CartSidebar />}
      
      <main className={`flex-grow w-full ${!shouldHidePublicLayout ? 'pt-0' : ''}`}>
        {children}
      </main>
      
      {!shouldHidePublicLayout && <Footer />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen w-full bg-background text-white font-sans flex flex-col">
            <TextureOverlay />
            <Layout>
              <Routes>
                {/* --- PUBLIC ROUTES --- */}
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<AllProducts />} />
                <Route path="/leagues" element={<AllLeagues />} />
                <Route path="/team/:id" element={<TeamDetails />} />
                <Route path="/leagues/:id" element={<LeagueDetails />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                
                {/* --- AUTH ROUTES --- */}
                <Route path="/login" element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                } />
                <Route path="/register" element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                } />

                <Route path="/profile" element={
                  <ProtectedRoute>
                    <UserProfile />
                  </ProtectedRoute>
                } />

                <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
                <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />

                {/* --- USER PROTECTED ROUTES --- */}
                <Route path="/checkout" element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                } />
                <Route path="/order/:id" element={
                  <ProtectedRoute>
                    <OrderDetails />
                  </ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute>
                    <MyOrders />
                  </ProtectedRoute>
                } />

                {/* --- ADMIN PROTECTED ROUTES --- */}
                {/* Note: AdminDashboard includes its own 'AdminLayout' */}
                <Route 
                  path="/admin" 
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  } 
                />
                <Route 
                  path="/admin/orders" 
                  element={
                    <AdminRoute>
                      <AdminOrders />
                    </AdminRoute>
                  } 
                />
                <Route 
                  path="/admin/products" 
                  element={
                    <AdminRoute>
                      <AdminProducts />
                    </AdminRoute>
                  } 
                />
                <Route path="/admin/users" element={
                  <AdminRoute>
                    <AdminUsers />
                  </AdminRoute>
                } />
                <Route 
                  path="/admin/settings" 
                  element={
                    <AdminRoute>
                      <AdminLeaguesTeams />
                    </AdminRoute>
                  } 
                />
                
                {/* You can add more admin sub-routes here later like:
                <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} /> 
                */}

                {/* --- ERROR ROUTES --- */}
                <Route path="/unauthorized" element={<Unauthorized />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;