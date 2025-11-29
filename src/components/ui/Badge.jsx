import React from 'react';
import { cn } from '../../utils/cn';

const Badge = ({ children, variant = 'default', className }) => {
  const variants = {
    default: "bg-white text-black",
    dark: "bg-black text-white border border-white/20",
    accent: "bg-red-600 text-white"
  };

  return (
    <div className={cn("inline-block text-[10px] font-black uppercase px-2 py-1 transform -skew-x-12", variants[variant], className)}>
      <span className="block transform skew-x-12 tracking-widest">{children}</span>
    </div>
  );
};

export default Badge;
