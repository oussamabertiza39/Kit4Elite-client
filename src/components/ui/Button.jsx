import React from 'react';
import { cn } from '../../utils/cn';

const Button = ({ children, variant = 'primary', className, ...props }) => {
  const baseStyles = "uppercase font-bold tracking-widest text-xs py-3 px-6 transition-all duration-300 transform skew-x-[-6deg]";
  
  const variants = {
    primary: "bg-white text-black hover:bg-gray-200 border border-transparent",
    outline: "bg-transparent text-white border border-white/20 hover:border-white hover:bg-white/5",
    ghost: "bg-transparent text-gray-400 hover:text-white",
    danger: "bg-red-600 text-white hover:bg-red-700"
  };

  return (
    <button className={cn(baseStyles, variants[variant], className)} {...props}>
      <span className="block skew-x-[6deg]">{children}</span>
    </button>
  );
};

export default Button;
