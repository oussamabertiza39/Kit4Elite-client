import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await api.put(`/users/reset-password/${token}`, { password });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired token.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center animate-fade-in">
        <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 p-8 rounded-sm shadow-2xl text-center">
            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-oswald font-bold uppercase italic text-white mb-2">Password Reset!</h2>
            <p className="text-gray-400 text-sm mb-4">You can now login with your new password.</p>
            <p className="text-xs text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center animate-fade-in">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 p-8 rounded-sm shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-2">Reset Password</h1>
          <p className="text-gray-400 text-sm">Create a new secure password.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="p-3 bg-red-500/10 border border-red-500 text-red-500 text-sm text-center uppercase font-bold flex items-center justify-center gap-2"><AlertTriangle size={16}/> {error}</div>}
          
          <div>
            <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <Input 
                type="password" 
                placeholder="New Password" 
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <Input 
                type="password" 
                placeholder="Confirm New Password" 
                className="pl-10"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <Button variant="primary" type="submit" className="w-full py-4" disabled={loading}>
            {loading ? 'Resetting...' : 'Set New Password'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;