import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import KFLogo from '../components/ui/KFLogo';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await register(name, email, password);
    if (success) navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative z-20">
      <div className="w-full max-w-md bg-surface border border-border p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-white"></div>
        
        <div className="flex justify-center mb-10">
          <KFLogo className="scale-125" />
        </div>

        <h2 className="text-3xl font-oswald font-black uppercase italic mb-2 text-center">Join The Elite</h2>
        <p className="text-gray-500 text-center font-mono text-xs uppercase tracking-widest mb-8">Create your profile</p>

        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-500 p-3 text-xs font-bold uppercase tracking-wide mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input 
              type="text" 
              placeholder="Full Name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Input 
              type="email" 
              placeholder="Email Address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <Button type="submit" className="w-full py-4 mt-4">Register</Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm font-mono">
            Already a member? <Link to="/login" className="text-white border-b border-white hover:text-gray-300 transition">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
