// src/components/Footer.jsx

import React from 'react';
import { Database, AlertCircle, Heart } from 'lucide-react';

const Footer = ({ onOpenSupport }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-12 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8 mb-8">

          {/* Brand & Mission */}
          <div>
            <h3 className="text-white font-black text-xl mb-4">🇰🇪 Pesa Yangu</h3>
            <p className="text-sm leading-relaxed mb-6">
              Democratizing Kenya's public data. We turn complex government information into
              simple, actionable insights for every citizen to understand.
            </p>

            {/* NEW: Action Button triggers the Modal */}
            <button
              onClick={() => {
                console.log("Footer: Support button clicked");
                if (onOpenSupport) onOpenSupport();
                else console.error("Footer: onOpenSupport prop is missing");
              }}
              className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors shadow-lg shadow-blue-900/50"
            >
              <Heart size={16} className="text-red-300 fill-current" />
              Support / Contact Us
            </button>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4">Data Sources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://www.treasury.go.ke/" target="_blank" rel="noreferrer" className="hover:text-white transition flex items-center gap-2">
                  <Database size={14} /> National Treasury Website
                </a>
              </li>
              <li>
                <a href="http://kenyalaw.org/kenya_gazette/" target="_blank" rel="noreferrer" className="hover:text-white transition flex items-center gap-2">
                  <Database size={14} /> Kenya Law (Gazettes)
                </a>
              </li>
              <li>
                <a href="https://cob.go.ke/" target="_blank" rel="noreferrer" className="hover:text-white transition flex items-center gap-2">
                  <Database size={14} /> Office of the Controller of Budget
                </a>
              </li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="bg-slate-800 p-4 rounded-lg h-fit">
            <h4 className="text-white font-bold mb-2 flex items-center gap-2">
              <AlertCircle size={16} className="text-yellow-500" /> Disclaimer
            </h4>
            <p className="text-xs leading-relaxed">
              This dashboard is a civic-tech initiative and is <strong>not</strong> an official government portal.
              Data is extracted from public Gazette notices. While we strive for accuracy,
              figures should be cross-referenced with official Treasury documents.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
          <p>&copy; {year} Pesa Yangu Initiative.</p>
          <p className="text-slate-600 mt-2 md:mt-0">Ghost Protocol Active • v1.0.0</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;