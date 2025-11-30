import React, { useEffect } from 'react';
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
import Loader from './components/ui/Loader';
import TopLoader from './components/ui/TopLoader';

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

// --- UTILS ---

// Scrolls to top of page on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// --- ROUTE GUARDS ---

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  if (user) return <Navigate to="/" replace />;
  return children;
};

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;
  if (!user || !user.isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};

// --- MAIN LAYOUT COMPONENT ---
const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // List of paths where Navbar/Footer should be HIDDEN
  const hideLayoutPrefixes = [
    '/login', 
    '/register', 
    '/unauthorized', 
    '/forgot-password', 
    '/reset-password',
    '/admin' // Admin pages have their own layout
  ];

  // Check if current path starts with any of the prefixes
  const shouldHidePublicLayout = hideLayoutPrefixes.some(path => 
    location.pathname.startsWith(path)
  );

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
          <TopLoader />
          <ScrollToTop /> {/* Fixes scroll position issue */}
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
                
                {/* Fixed Route: typically singular /product/:id */}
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
                <Route path="/forgot-password" element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                } />
                <Route path="/reset-password/:token" element={
                  <PublicRoute>
                    <ResetPassword />
                  </PublicRoute>
                } />

                {/* --- USER PROTECTED ROUTES --- */}
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <UserProfile />
                  </ProtectedRoute>
                } />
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
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><AdminLeaguesTeams /></AdminRoute>} />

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