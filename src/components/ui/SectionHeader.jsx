import React from 'react';

const SectionHeader = ({ title, subtitle, align = 'left' }) => {
  const alignmentClass = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  
  return (
    <div className={`flex flex-col mb-12 ${alignmentClass}`}>
      <h2 className="text-5xl md:text-7xl font-oswald font-black uppercase italic tracking-tight leading-none mb-2">
        {title}
      </h2>
      {subtitle && (
        <p className="text-gray-500 font-mono text-sm uppercase tracking-widest border-l-2 border-white pl-3 ml-1">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
