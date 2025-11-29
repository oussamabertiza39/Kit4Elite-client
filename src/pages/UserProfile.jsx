import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Save, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';

const UserProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Basic Info
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Security
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI States
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // 1. Validation for Password Change
    if (newPassword) {
        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        if (!currentPassword) {
            setMessage({ type: 'error', text: 'Please enter your current password to confirm changes.' });
            return;
        }
    }

    try {
      setLoading(true);
      
      const payload = {
        id: user._id,
        name,
        email,
        // Only send password fields if user intends to change it
        ...(newPassword && { password: newPassword, currentPassword }), 
      };

      const { data } = await api.put('/users/profile', payload);
      
      setLoading(false);
      setMessage({ type: 'success', text: 'Profile Updated Successfully' });
      
      // Update Local Storage
      localStorage.setItem('userInfo', JSON.stringify(data));
      
      // Clear password fields on success
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Optional: reload to refresh context
      setTimeout(() => window.location.reload(), 1000);

    } catch (err) {
      setLoading(false);
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Update failed' 
      });
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-4xl mx-auto animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black shadow-lg">
            <User size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-oswald font-bold uppercase italic text-white">My Profile</h1>
            <p className="text-gray-400 text-sm">Manage your account settings</p>
          </div>
      </div>

      {/* Messages */}
      {message.text && (
        <div className={`p-4 mb-6 text-sm font-bold uppercase border flex items-center gap-2 ${message.type === 'error' ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-green-500/10 border-green-500 text-green-500'}`}>
            {message.type === 'error' ? <AlertCircle size={16} /> : <ShieldCheck size={16} />}
            {message.text}
        </div>
      )}

      {loading && <Loader />}

      <form onSubmit={submitHandler} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* --- LEFT: PERSONAL INFO --- */}
          <div className="bg-[#0a0a0a] border border-white/10 p-8 rounded-sm h-fit">
            <h2 className="text-lg font-bold uppercase text-white mb-6 flex items-center gap-2">
                <User size={18} className="text-gray-400" /> Personal Details
            </h2>
            
            <div className="space-y-6">
                <div>
                    <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Full Name</label>
                    <Input 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Email Address</label>
                    <Input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                    />
                </div>
            </div>
          </div>

          {/* --- RIGHT: SECURITY --- */}
          <div className="bg-[#0a0a0a] border border-white/10 p-8 rounded-sm h-fit relative overflow-hidden">
            {/* Texture decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Lock size={120} />
            </div>

            <h2 className="text-lg font-bold uppercase text-white mb-6 flex items-center gap-2">
                <ShieldCheck size={18} className="text-gray-400" /> Security
            </h2>
            
            <div className="space-y-6 relative z-10">
                <div className="bg-white/5 p-4 rounded border border-white/5">
                    <label className="text-xs font-bold uppercase text-yellow-500 mb-1 flex items-center gap-1">
                        Current Password <span className="text-[10px] text-gray-500 font-normal ml-auto">(Required to change password)</span>
                    </label>
                    <Input 
                        type="password"
                        placeholder="••••••••"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="bg-black border-white/20"
                    />
                </div>

                <div className="pt-2 border-t border-white/5">
                    <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">New Password</label>
                    <Input 
                        type="password"
                        placeholder="Leave blank to keep current"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>

                <div>
                    <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Confirm New Password</label>
                    <Input 
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>
            </div>
          </div>

          {/* --- ACTION BAR --- */}
          <div className="md:col-span-2 flex justify-end">
            <Button variant="primary" type="submit" className="w-full md:w-auto px-8 flex items-center justify-center gap-2">
                <Save size={18} /> Save Changes
            </Button>
          </div>

      </form>
    </div>
  );
};

export default UserProfile;