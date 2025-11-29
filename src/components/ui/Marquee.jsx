import React from 'react';

const Marquee = ({ text }) => {
  return (
    <div className="bg-white text-black py-3 overflow-hidden relative border-y border-border z-20">
      <div className="whitespace-nowrap inline-block animate-marquee">
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">{text}</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">//</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">{text}</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">//</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">{text}</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">//</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">{text}</span>
        <span className="text-sm font-black italic uppercase tracking-[0.3em] mx-4">//</span>
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Marquee;
