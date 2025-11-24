import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Download, Share2 } from 'lucide-react';

const ShareableCard = ({ children, title, subtitle }) => {
  const cardRef = useRef(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      // 1. Capture the element
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#ffffff', // Ensure white background
        scale: 2, // Higher quality for Retina displays/Twitter
      });

      // 2. Convert to image
      const image = canvas.toDataURL('image/png');

      // 3. Trigger Download
      const link = document.createElement('a');
      link.href = image;
      link.download = `PesaYangu-${title.replace(/\s+/g, '-')}.png`;
      link.click();
    } catch (err) {
      console.error("Screenshot failed:", err);
    }
  };

  return (
    <div className="relative group">
      {/* The Download Button (Floating top left) */}
      <button
        onClick={handleDownload}
        className="absolute top-4 left-4 z-10 bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs font-bold shadow-sm"
        title="Download Image"
      >
        <Download size={14} /> Save Card
      </button>

      {/* The Content to be Captured */}
      <div
        ref={cardRef}
        className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 relative"
      >
        {/* Branding Watermark (Visible but subtle, becomes part of the image) */}
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">KE</h1>
        </div>

        <div className="mb-4">
          <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>

        {/* The Chart Goes Here */}
        <div className="mb-6">
          {children}
        </div>

        {/* Footer for the Image */}
        <div className="flex justify-between items-end border-t border-gray-100 pt-4 mt-2">
          <div>
            <p className="text-[10px] font-bold text-slate-900">🇰🇪 Pesa Yangu</p>
            <p className="text-[9px] text-slate-500">Making Fiscal Data Accessible</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] text-slate-400">Source: Kenya Gazette</p>
            <p className="text-[9px] text-blue-500 font-mono">pesayangu_ke</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareableCard;