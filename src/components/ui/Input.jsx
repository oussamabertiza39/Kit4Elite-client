import React from 'react';
import { cn } from '../../utils/cn';

const Input = ({ className, ...props }) => {
  return (
    <input 
      className={cn(
        "w-full bg-transparent border-b-2 border-white/20 py-3 text-sm font-bold uppercase tracking-wider placeholder:text-gray-600 outline-none focus:border-white transition-colors",
        className
      )}
      {...props}
    />
  );
};

export default Input;
