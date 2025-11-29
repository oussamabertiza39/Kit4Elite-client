import React from 'react';
import KFLogo from '../ui/KFLogo';
import Input from '../ui/Input';
import Button from '../ui/Button';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface relative z-10 pt-20 pb-10 mt-auto">
      <div className="w-full max-w-[1600px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        
        {/* Brand Column */}
        <div className="col-span-1 md:col-span-2">
          <KFLogo className="mb-6 scale-90 origin-left" />
          <p className="text-gray-500 text-sm max-w-sm leading-relaxed mb-6 font-mono">
            ENGINEERED FOR ATHLETES. DESIGNED FOR THE STREETS. AUTHENTIC PERFORMANCE WEAR.
          </p>
        </div>
        
        {/* Links */}
        <div>
          <h4 className="text-lg font-oswald font-bold uppercase italic mb-6">Shop</h4>
          <ul className="space-y-3 text-sm text-gray-400 font-mono uppercase tracking-wide">
            {['New Arrivals', 'Best Sellers', 'Jerseys', 'Training'].map(item => (
              <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
            ))}
          </ul>
        </div>
        
        {/* Newsletter */}
        <div>
          <h4 className="text-lg font-oswald font-bold uppercase italic mb-6">Join The Elite</h4>
          <div className="flex gap-2">
            <Input placeholder="EMAIL ADDRESS" />
            <Button variant="outline" className="px-4">Join</Button>
          </div>
        </div>
      </div>
      
      <div className="w-full max-w-[1600px] mx-auto px-6 border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-gray-600 font-mono uppercase tracking-widest">
        <p>&copy; 2024 KIT4ELITE INC.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <span>Privacy Policy</span>
          <span>Terms of Use</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
