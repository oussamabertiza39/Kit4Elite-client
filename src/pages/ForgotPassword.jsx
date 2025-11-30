import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await api.post('/users/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      // --- CUSTOM ERROR HANDLING ---
      if (err.response) {
        if (err.response.status === 404) {
          setError("We couldn't find an account with that email address.");
        } else if (err.response.status === 500) {
          setError("Server error. Please try again later.");
        } else {
          // Fallback to the message sent from backend
          setError(err.response.data?.message || 'Failed to send email.');
        }
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center animate-fade-in">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 p-8 rounded-sm shadow-2xl relative">
        
        {/* Back Link */}
        <Link to="/login" className="absolute top-6 left-6 text-gray-500 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>

        <div className="text-center mb-8 mt-4">
          <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-2">Forgot Password?</h1>
          <p className="text-gray-400 text-sm">Enter your email and we'll send you a recovery link.</p>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-white font-bold uppercase mb-2">Email Sent!</h3>
            <p className="text-gray-400 text-sm mb-6">Check your inbox for instructions to reset your password.</p>
            <Button variant="outline" onClick={() => setSuccess(false)} className="w-full">
               Try another email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Custom Error UI */}
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/50 text-red-400 text-sm text-center font-bold flex flex-col items-center gap-2 rounded-sm animate-pulse">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}
            
            <div>
              <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <Input 
                  type="email" 
                  placeholder="name@example.com" 
                  className="pl-10"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if(error) setError(''); // Clear error when user types
                  }}
                  required
                />
              </div>
            </div>

            <Button variant="primary" type="submit" className="w-full py-4" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;