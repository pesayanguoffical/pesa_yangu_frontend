import React, { useState } from 'react';
import { X, Copy, Check, Wallet, Mail, MessageCircle, Github, ShieldAlert, Heart } from 'lucide-react';

const SupportModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('support'); // 'support' or 'contact'
  const [copiedField, setCopiedField] = useState(null);

  console.log("SupportModal Rendered. isOpen:", isOpen);
  if (!isOpen) return null;

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // YOUR WALLET CONFIGURATION
  const cryptoWallets = [
    {
      id: 'usdt',
      name: 'USDT (Tether)',
      network: 'Polygon / BSC / ERC20',
      address: '0xee9a3b5264de3ae0b93d1ef4a910712a486f96a5',
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      id: 'usdc',
      name: 'USDC (USD Coin)',
      network: 'Polygon / BSC / ERC20',
      address: '0xee9a3b5264de3ae0b93d1ef4a910712a486f96a5',
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    }
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 relative">

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Heart className="text-red-500 fill-current" size={20} /> Support Pesa Yangu
          </h2>
          <button onClick={onClose} className="p-3 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('support')}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'support' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            Donate (Crypto)
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'contact' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            Secure Contact
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">

          {/* --- SUPPORT TAB --- */}
          {activeTab === 'support' && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg flex gap-3 items-start border border-blue-100">
                <ShieldAlert className="text-blue-600 flex-shrink-0 mt-1" size={18} />
                <p className="text-xs text-blue-800 leading-relaxed">
                  To maintain independence and anonymity, we <strong>do not</strong> accept M-Pesa or Bank Transfers.
                  We rely on crypto to cover server costs.
                </p>
              </div>

              <div className="space-y-3">
                {cryptoWallets.map((wallet) => (
                  <div key={wallet.id} className={`p-4 rounded-xl border border-gray-100 ${wallet.bg}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className={`font-bold text-sm ${wallet.color}`}>{wallet.name}</span>
                      <span className="text-[10px] font-mono bg-white px-2 py-1 rounded border border-gray-200 text-gray-500 uppercase">
                        {wallet.network}
                      </span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <code className="flex-1 bg-white p-2 rounded border border-gray-200 text-[10px] md:text-xs font-mono text-gray-600 truncate">
                        {wallet.address}
                      </code>
                      <button
                        onClick={() => handleCopy(wallet.address, wallet.id)}
                        className="p-2 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors flex-shrink-0"
                        title="Copy Address"
                      >
                        {copiedField === wallet.id ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-center text-[10px] text-gray-400 mt-4">
                Funds are used strictly for hosting, data extraction tools, and domain privacy.
              </p>
            </div>
          )}

          {/* --- CONTACT TAB --- */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <p className="text-sm text-gray-600 text-center">
                Found a bug or have data to share? Reach out securely.
              </p>

              <div className="grid gap-4">
                {/* Email */}
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="bg-white p-3 rounded-full shadow-sm">
                    <Mail size={20} className="text-slate-700" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-gray-400 uppercase">Secure Email</p>
                    <p className="text-sm font-bold text-slate-800 truncate">pesayanguofficial@proton.me</p>
                  </div>
                  <button
                    onClick={() => handleCopy('pesayanguofficial@proton.me', 'email')}
                    className="text-gray-400 hover:text-slate-700 p-2"
                  >
                    {copiedField === 'email' ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                  </button>
                </div>

                {/* Twitter / X */}
                <a href="https://x.com/pesayangu_ke" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors group">
                  <div className="bg-white p-3 rounded-full shadow-sm">
                    <MessageCircle size={20} className="text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Twitter / X</p>
                    <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">@pesayangu_ke</p>
                  </div>
                  <div className="text-gray-400">↗</div>
                </a>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SupportModal;