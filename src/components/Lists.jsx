// src/components/Lists.jsx
import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';

const formatMoney = (amount) => {
  // Convert to number if it's a string
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);

  // Check if it's actually a number and not NaN
  if (isNaN(num)) return '0';

  // Handle zero separately - but still format it
  if (num === 0) return '0';

  // Format based on magnitude
  if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return Math.round(num).toLocaleString();
};

const getProgressStatus = (absorption, dateStr) => {
  if (!dateStr) return 'gray';

  const date = new Date(dateStr);
  const monthIndex = date.getMonth(); // 0 = Jan, 6 = July
  // Fiscal Month: July = 1, June = 12
  // If month >= 6 (July-Dec), fiscal = month - 5. (6->1, 7->2... 11->6)
  // If month < 6 (Jan-Jun), fiscal = month + 7. (0->7, 1->8... 5->12)
  const fiscalMonth = monthIndex >= 6 ? monthIndex - 5 : monthIndex + 7;

  const targetAbsorption = (fiscalMonth / 12) * 100;

  if (absorption > targetAbsorption + 10) return 'red'; // High Burn
  if (absorption < targetAbsorption - 15) return 'orange'; // Starved
  return 'green'; // On Track
};

const GenericList = ({ title, data, type, selectedMonth }) => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState(type === 'County' ? 'cash_desc' : 'burn_desc');
  const [viewType, setViewType] = useState('Recurrent'); // Toggle for Ministries
  const [showAll, setShowAll] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null); // For desktop hover tooltip
  const [expandedItem, setExpandedItem] = useState(null); // For mobile click/tap expansion

  // 1. Filter the data based on the Component Type (Ministry vs County)
  // AND the View Type (Recurrent vs Development)
  const filteredData = useMemo(() => {
    if (!data) return [];

    return data.filter(item => {
      // Safety Check
      if (!item || !item.type) return false;

      // Search Filter
      const matchesSearch = item.entity_name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;

      // Type Filter
      const itemType = item.type.trim();

      if (type === 'County') {
        return itemType === 'County';
      }

      if (type === 'Ministry') {
        // If user selected "Salaries", show Recurrent. If "Projects", show Development.
        return itemType === viewType;
      }

      return false;
    });
  }, [data, search, type, viewType]);

  // 2. Sort the data
  const sorted = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      const valA_Abs = a.absorption_rate || 0;
      const valB_Abs = b.absorption_rate || 0;
      // IMPORTANT: Use the field from Python 'monthly_spend'
      const valA_Cash = a.monthly_spend || 0;
      const valB_Cash = b.monthly_spend || 0;

      if (sortBy === 'burn_desc') return valB_Abs - valA_Abs;
      if (sortBy === 'burn_asc') return valA_Abs - valB_Abs;
      if (sortBy === 'cash_desc') return valB_Cash - valA_Cash;
      return 0;
    });
  }, [filteredData, sortBy]);

  const displayed = showAll ? sorted : sorted.slice(0, 10);

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 flex flex-col border border-gray-100 h-full min-h-[400px]">
      <div className="mb-4">
        <h3 className="font-bold text-gray-800 text-lg mb-2">{title}</h3>

        {/* Toggle for Ministries */}
        {type === 'Ministry' && (
          <div className="flex gap-2 mb-3 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewType('Recurrent')}
              className={`flex-1 text-xs font-bold py-2 rounded-md transition ${viewType === 'Recurrent' ? 'bg-white text-orange-600 shadow' : 'text-gray-500'}`}
            >
              Salaries (Recurrent)
            </button>
            <button
              onClick={() => setViewType('Development')}
              className={`flex-1 text-xs font-bold py-2 rounded-md transition ${viewType === 'Development' ? 'bg-white text-blue-600 shadow' : 'text-gray-500'}`}
            >
              Projects (Dev)
            </button>
          </div>
        )}

        {/* Search and Sort Controls */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg outline-none"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={sortBy}
            className="text-xs sm:text-xs font-bold bg-gray-50 text-gray-600 px-3 py-2.5 rounded-lg border border-gray-200 outline-none min-w-[160px]"
            onChange={(e) => setSortBy(e.target.value)}
          >
            {type === 'Ministry' ? (
              <>
                <option value="burn_desc">Highest Utilization %</option>
                <option value="burn_asc">Lowest Utilization %</option>
                <option value="cash_desc">Highest Cash</option>
              </>
            ) : (
              <>
                <option value="cash_desc">Highest Cash</option>
                <option value="burn_desc">Highest Utilization %</option>
                <option value="burn_asc">Lowest Utilization %</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* List Items */}
      <div className="space-y-3 flex-1 overflow-y-auto pr-1 md:pr-2" style={{ minHeight: '300px', maxHeight: '500px' }}>
        {displayed.length > 0 ? (
          displayed.map((item, index) => {
            const absorptionRate = item.absorption_rate || 0;
            const monthlySpending = item.monthly_spend || 0;
            const isExpanded = expandedItem === item.vote_code;

            const statusColor = getProgressStatus(absorptionRate, selectedMonth);
            let barColor = 'bg-green-500';
            let textColor = 'text-green-600';

            if (statusColor === 'red') {
              barColor = 'bg-red-500';
              textColor = 'text-red-600';
            } else if (statusColor === 'orange') {
              barColor = 'bg-orange-500';
              textColor = 'text-orange-600';
            }

            // Extract month name from selectedMonth (e.g. "September 2025" -> "September")
            const monthName = selectedMonth ? selectedMonth.split(' ')[0] : 'Monthly';

            return (
              <div
                key={`${item.vote_code}-${index}`}
                className={`border-b border-gray-50 pb-2 last:border-0 relative group cursor-pointer transition-all ${isExpanded ? 'bg-blue-50 p-2 rounded-lg border-blue-200' : 'hover:bg-gray-50'
                  }`}
                onMouseEnter={(e) => {
                  // Desktop: show floating tooltip (only for ministries)
                  if (type === 'Ministry') {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHoveredItem({ ...item, top: rect.top, left: rect.left, width: rect.width });
                  }
                }}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={() => {
                  // Mobile/Desktop: toggle accordion expansion
                  setExpandedItem(isExpanded ? null : item.vote_code);
                }}
              >
                <div className="flex justify-between items-start mb-1 gap-2">
                  <p className="text-sm md:text-sm font-bold text-gray-700 flex-1 line-clamp-2 leading-tight">
                    {item.entity_name}
                  </p>
                  <span className={`text-sm font-bold ${textColor} whitespace-nowrap flex-shrink-0`}>
                    {absorptionRate.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full mt-1 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.min(absorptionRate, 100)}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 text-right">
                  {monthName} Release: {formatMoney(monthlySpending)}
                </p>

                {/* Accordion-style expanded details */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-blue-200 grid grid-cols-2 gap-y-2 text-xs">
                    <span className="text-slate-600 font-medium">Parliament Promised:</span>
                    <span className="text-right font-mono text-slate-800">{formatMoney(item.budget)}</span>

                    <span className="text-slate-600 font-medium">Treasury Released:</span>
                    <span className="text-right font-mono text-green-600">{formatMoney(item.cumulative_spend)}</span>

                    <span className="text-slate-600 font-medium">Waiting For:</span>
                    <span className="text-right font-mono text-orange-600">{formatMoney((item.budget || 0) - (item.cumulative_spend || 0))}</span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No data found.</p>
        )}
      </div>

      {/* Floating Tooltip (Desktop only for Ministries) */}
      {hoveredItem && type === 'Ministry' && (
        <div
          className="fixed z-50 bg-slate-800 text-white text-xs rounded-lg p-3 shadow-xl pointer-events-none w-64 hidden md:block"
          style={{
            top: hoveredItem.top - 10,
            left: hoveredItem.left + hoveredItem.width + 10,
            transform: 'translateY(-50%)'
          }}
        >
          <div className="font-bold mb-2 text-blue-300 border-b border-slate-600 pb-1">{hoveredItem.entity_name}</div>
          <div className="grid grid-cols-2 gap-y-1">
            <span className="text-slate-400">Parliament Promised:</span>
            <span className="text-right font-mono">{formatMoney(hoveredItem.budget)}</span>

            <span className="text-slate-400">Treasury Released:</span>
            <span className="text-right font-mono text-green-400">{formatMoney(hoveredItem.cumulative_spend)}</span>

            <span className="text-slate-400">Waiting For:</span>
            <span className="text-right font-mono text-orange-400">{formatMoney((hoveredItem.budget || 0) - (hoveredItem.cumulative_spend || 0))}</span>
          </div>
        </div>
      )}

      {/* Toggle for Show All */}
      {sorted.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="flex items-center justify-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 py-2 transition mt-4"
        >
          {showAll ? (
            <>
              Show Less <ChevronUp size={16} />
            </>
          ) : (
            <>
              Show All ({sorted.length}) <ChevronDown size={16} />
            </>
          )}
        </button>
      )}
    </div>
  );
};

export const MinistryList = ({ data, selectedMonth }) => <GenericList title="Ministries" data={data} type="Ministry" selectedMonth={selectedMonth} />;
export const CountyCheck = ({ data, selectedMonth }) => <GenericList title="Counties" data={data} type="County" selectedMonth={selectedMonth} />;