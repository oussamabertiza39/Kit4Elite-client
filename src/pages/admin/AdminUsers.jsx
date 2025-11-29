import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../services/api';
import Loader from '../../components/ui/Loader';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { 
  Trash2, User, ShieldAlert, Check, Search, 
  Edit, MoreHorizontal, Mail, Shield, X, Save 
} from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', isAdmin: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredUsers(users);
    } else {
      const lower = searchTerm.toLowerCase();
      setFilteredUsers(users.filter(u => 
        u.name.toLowerCase().includes(lower) || 
        u.email.toLowerCase().includes(lower)
      ));
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This cannot be undone.')) {
      try {
        await api.delete(`/users/${id}`);
        setUsers(prev => prev.filter((user) => user._id !== id));
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  // --- HELPER: Fix N/A Date ---
  const getUserDate = (user) => {
    // 1. Try standard createdAt field
    if (user.createdAt) {
      return new Date(user.createdAt).toLocaleDateString();
    }
    // 2. Fallback: Extract timestamp from MongoDB _id (First 8 hex chars)
    if (user._id) {
      try {
        const timestamp = parseInt(user._id.substring(0, 8), 16) * 1000;
        return new Date(timestamp).toLocaleDateString();
      } catch (e) {
        return 'Unknown';
      }
    }
    return 'Unknown';
  };

  // --- EDIT HANDLERS ---

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, isAdmin: user.isAdmin });
    setIsModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
        const { data } = await api.put(`/users/${editingUser._id}`, formData);
        
        // Update local state
        setUsers(prev => prev.map(u => u._id === editingUser._id ? data : u));
        
        setIsModalOpen(false);
        setEditingUser(null);
        alert("User updated successfully");
    } catch (err) {
        alert("Failed to update user");
    } finally {
        setSaving(false);
    }
  };

  const toggleAdminStatus = (currentStatus) => {
    setFormData(prev => ({ ...prev, isAdmin: !currentStatus }));
  };

  if (loading) return <AdminLayout><div className="h-[50vh] flex items-center justify-center"><Loader /></div></AdminLayout>;

  return (
    <AdminLayout>
      
      {/* HEADER & STATS */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
        <div>
           <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-1">Users</h1>
           <p className="text-gray-400 text-sm">Manage access and registered accounts</p>
        </div>
        
        <div className="flex gap-4">
            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-sm text-center">
                <span className="block text-2xl font-bold text-white">{users.length}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest">Total Users</span>
            </div>
            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-sm text-center">
                <span className="block text-2xl font-bold text-blue-500">{users.filter(u => u.isAdmin).length}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest">Admins</span>
            </div>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <Input 
            placeholder="Search by Name or Email..." 
            className="pl-10 bg-black/50 border-white/10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white/5 border border-white/10 rounded-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/40 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Join Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm text-gray-300">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4">
                     <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-black font-bold ${user.isAdmin ? 'bg-white' : 'bg-gray-700 text-white'}`}>
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="font-bold text-white">{user.name}</div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                <Mail size={10} /> {user.email}
                            </div>
                        </div>
                     </div>
                  </td>
                  <td className="p-4">
                    {user.isAdmin ? (
                      <Badge variant="accent" className="flex items-center gap-1 w-fit border-blue-500 text-blue-400 bg-blue-500/10">
                        <ShieldAlert size={10} /> Admin
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="flex items-center gap-1 w-fit text-gray-400 border-gray-600">
                        <User size={10} /> Customer
                      </Badge>
                    )}
                  </td>
                  <td className="p-4 text-xs font-mono text-gray-500">
                    {/* Use Helper Function Here */}
                    {getUserDate(user)}
                  </td>
                  <td className="p-4 text-right">
                     <div className="flex justify-end gap-2">
                        <button 
                            onClick={() => openEditModal(user)}
                            className="p-2 hover:bg-white text-gray-400 hover:text-black transition-colors rounded-full"
                            title="Edit User"
                        >
                            <Edit size={16} />
                        </button>
                        
                        <button 
                            onClick={() => deleteUser(user._id)}
                            className="p-2 hover:bg-red-500 text-gray-400 hover:text-white transition-colors rounded-full"
                            title="Delete User"
                        >
                            <Trash2 size={16} />
                        </button>
                     </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                    <td colSpan="4" className="p-12 text-center text-gray-500 uppercase text-xs">No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- EDIT USER MODAL --- */}
      {isModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111] border border-white/20 w-full max-w-md p-6 rounded-sm">
             <div className="flex justify-between items-start mb-6 border-b border-white/10 pb-4">
                <div>
                   <h2 className="text-xl font-oswald font-bold uppercase italic text-white">Edit User</h2>
                   <p className="text-xs text-gray-500">ID: {editingUser._id}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-gray-500 hover:text-white" /></button>
             </div>

             <form onSubmit={handleUpdateUser} className="space-y-4">
                <div>
                   <label className="text-xs font-bold uppercase text-gray-400">Full Name</label>
                   <Input 
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                   />
                </div>
                <div>
                   <label className="text-xs font-bold uppercase text-gray-400">Email Address</label>
                   <Input 
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                   />
                </div>
                
                {/* Role Toggle */}
                <div className="bg-white/5 p-4 rounded border border-white/10 flex items-center justify-between">
                    <div>
                        <span className="text-sm font-bold text-white flex items-center gap-2">
                           <Shield size={16} className={formData.isAdmin ? "text-blue-500" : "text-gray-500"} /> 
                           Admin Privileges
                        </span>
                        <p className="text-[10px] text-gray-500 mt-1">
                            {formData.isAdmin ? "User has full access to dashboard." : "User has standard customer access."}
                        </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={formData.isAdmin}
                            onChange={() => toggleAdminStatus(formData.isAdmin)} 
                        />
                        <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-white/10 mt-4">
                    <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button variant="primary" type="submit" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
             </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;