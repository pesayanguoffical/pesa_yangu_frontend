import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

const DataDisclaimer = () => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium bg-blue-50 px-3 py-1.5 rounded-full w-fit"
      >
        <Info size={14} /> How to read this data
      </button>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 relative mt-4">
      <button
        onClick={() => setIsOpen(false)}
        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
      >
        <X size={16} />
      </button>

      <h4 className="font-bold mb-2 text-slate-900">Data Interpretation Notes</h4>
      <ul className="space-y-2 list-disc pl-4">
        <li>
          <span className="font-bold">Source:</span> Controller of Budget Annual Report (FY 2024/25).
        </li>
        <li>
          <span className="font-bold">Stalled Projects (Empty List):</span> Indicates no stalled projects were explicitly reported by the COB for this county. This reflects reported data only.
        </li>
        <li>
          <span className="font-bold">Zero Values (0):</span>
          If a project lists <strong>KES 0</strong> for budget or payment, it indicates unfunded plans, data gaps in the official report, or projects that have stalled before any payment was made.
        </li>
      </ul>
      <p className="mt-3 text-[10px] text-slate-500 italic">
        "All figures are as reported in the August 2025 Gazette. Verify with official county records for audit purposes."
      </p>
    </div>
  );
};

export default DataDisclaimer;