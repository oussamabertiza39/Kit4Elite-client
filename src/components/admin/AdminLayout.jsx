import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Users, 
  Settings, 
  LogOut,
  Shirt
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext'; // Assuming you have an AuthContext

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  // Assuming useAuth provides logout and current user info
  // If you don't have this context yet, you can remove the hook and handle logout manually via localStorage
  const { logout, user } = useAuth(); 

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Orders', path: '/admin/orders', icon: <ShoppingBag size={20} /> },
    { name: 'Products', path: '/admin/products', icon: <Shirt size={20} /> },
    { name: 'Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Leagues & Teams', path: '/admin/settings', icon: <Settings size={20} /> },
    
  ];

  return (
    <div className="min-h-screen bg-black text-white flex pt-20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 hidden md:flex flex-col fixed h-[calc(100vh-80px)] top-20 left-0 bg-black z-40">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Admin Panel</h2>
          <p className="text-xs text-gray-500 mt-1">Welcome, {user?.name || 'Admin'}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'} // Exact match for dashboard
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wide rounded-sm transition-all duration-200 ${
                  isActive 
                    ? 'bg-white text-black' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wide text-red-500 hover:bg-red-500/10 rounded-sm w-full transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 p-6 lg:p-10 bg-[#0a0a0a]">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;