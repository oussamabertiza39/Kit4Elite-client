import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-center px-6">
      <div className="mb-6 p-6 rounded-full bg-red-500/10 border border-red-500/20 animate-pulse">
        <ShieldAlert size={64} className="text-red-500" />
      </div>
      
      <h1 className="text-4xl md:text-6xl font-oswald font-black uppercase italic tracking-tighter mb-4 text-white">
        Access Denied
      </h1>
      
      <p className="text-gray-400 mb-8 max-w-md text-sm uppercase tracking-widest">
        You do not have permission to view this page. This area is restricted to administrators only.
      </p>

      <div className="flex gap-4">
        <Button variant="primary" onClick={() => navigate('/')}>
          Return Home
        </Button>
      </div>
    </div>
  );
};

export default Unauthorized;