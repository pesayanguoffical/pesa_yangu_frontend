import React, { useState } from 'react';
import { Info } from 'lucide-react';

const InfoTooltip = ({ text }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative inline-flex ml-1 align-middle z-[9999]"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {/* Icon Trigger */}
      <button
        type="button"
        className="text-gray-400 hover:text-blue-500 transition-colors focus:outline-none flex items-center"
      >
        <Info size={14} />
      </button>

      {/* The Tooltip Box */}
      {isVisible && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 sm:w-64 bg-slate-800 text-white text-xs rounded-lg py-2 px-3 shadow-xl z-[10000] whitespace-normal">
          {/* Hover Bridge (Invisible div to prevent mouseleave when moving to tooltip) */}
          <div className="absolute top-full left-0 w-full h-4 bg-transparent"></div>

          {/* Arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800"></div>

          {/* Content */}
          <p className="leading-relaxed font-medium relative z-10">{text}</p>
        </div>
      )}
    </div>
  );
};

export default InfoTooltip;