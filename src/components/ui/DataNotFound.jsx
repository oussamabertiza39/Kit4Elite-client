import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from './Button'; // Adjust path to your UI Button

const DataNotFound = ({ 
  title = "Content Not Found", 
  message = "The item you are looking for does not exist or has been removed.",
  icon: Icon = AlertCircle,
  backLabel = "Go Back",
  onBack 
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 animate-fade-in">
      <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
        <Icon size={48} className="text-gray-500 opacity-80" />
      </div>
      
      <h2 className="text-3xl md:text-5xl font-oswald font-bold uppercase italic text-white mb-4">
        {title}
      </h2>
      
      <p className="text-gray-400 max-w-md text-sm md:text-base leading-relaxed mb-8">
        {message}
      </p>

      <Button 
        variant="primary" 
        onClick={handleBack} 
        className="flex items-center gap-2"
      >
        <ArrowLeft size={18} /> {backLabel}
      </Button>
    </div>
  );
};

export default DataNotFound;