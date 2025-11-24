import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Filter, Info } from 'lucide-react';

const formatCurrencyCompact = (value) => {
    if (!value) return "0";
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    return value.toLocaleString();
};

const Tooltip = ({ text }) => (
    <div className="group relative inline-block ml-1">
        <Info size={12} className="text-gray-400 cursor-help hover:text-blue-500" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
        </div>
    </div>
);

const SectorSummaryTable = ({ data }) => {
    const [showAll, setShowAll] = useState(false);
    const [sortBy, setSortBy] = useState('cash_desc');

    if (!data || data.length === 0) return (
        <div className="p-8 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            No sector data available.
        </div>
    );

    // --- SORTING LOGIC ---
    const sortedData = useMemo(() => {
        const sorted = [...data];
        if (sortBy === 'cash_desc') return sorted.sort((a, b) => b.total_spending - a.total_spending);
        if (sortBy === 'abs_desc') return sorted.sort((a, b) => b.absorption_rate - a.absorption_rate);
        if (sortBy === 'abs_asc') return sorted.sort((a, b) => a.absorption_rate - b.absorption_rate);
        return sorted;
    }, [data, sortBy]);

    // Calculate Average Utilization to determine "Pacing"
    const avgUtilization = data.reduce((acc, curr) => acc + curr.absorption_rate, 0) / data.length;

    const displayedData = showAll ? sortedData : sortedData.slice(0, 5);
    const maxCash = Math.max(...data.map(d => d.total_spending));

    // Sort options for dropdown
    const sortOptions = [
        { value: 'cash_desc', label: 'Most Cash Released' },
        { value: 'abs_desc', label: 'Highest Utilization %' },
        { value: 'abs_asc', label: 'Lowest Utilization %' }
    ];

    return (
        <div className="flex flex-col gap-4">

            {/* --- HEADER & CONTROLS --- */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div className="flex items-center gap-2">
                    <Filter size={16} className="text-slate-500" />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">Sort By:</span>
                </div>

                {/* Dropdown for both mobile and desktop */}
                <div className="w-full sm:w-auto">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full sm:w-auto px-4 py-2 text-xs font-bold bg-white text-slate-700 border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                    >
                        {sortOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* --- LEADERBOARD LIST --- */}
            <div className="space-y-3">
                {displayedData.map((sector, index) => {
                    const isCashSort = sortBy === 'cash_desc';
                    const widthPercent = isCashSort
                        ? Math.max((sector.total_spending / maxCash) * 100, 2)
                        : Math.min(sector.absorption_rate, 100);

                    // Logic: Are they ahead or behind the average pacing?
                    const isAhead = sector.absorption_rate > (avgUtilization + 5);
                    const isBehind = sector.absorption_rate < (avgUtilization - 5);
                    const pacingLabel = isAhead ? "Prioritized" : isBehind ? "Lagging" : "On Average";
                    const pacingColor = isAhead ? "text-blue-600" : isBehind ? "text-orange-500" : "text-gray-400";

                    const barColor = isCashSort
                        ? 'bg-slate-800'
                        : isAhead ? 'bg-blue-500' : isBehind ? 'bg-orange-500' : 'bg-slate-400';

                    return (
                        <div key={sector.sector} className="bg-white p-3 sm:p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">

                            {/* Top Row */}
                            <div className="flex justify-between items-start sm:items-center mb-2 gap-2">
                                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                    <span className="text-xs font-bold text-gray-300 w-4 shrink-0">#{index + 1}</span>
                                    <span className="font-bold text-slate-700 text-xs sm:text-sm truncate">{sector.sector}</span>
                                </div>
                                <div className="text-right shrink-0">
                                    {isCashSort ? (
                                        <div className="flex items-center justify-end gap-1">
                                            <span className="font-black text-slate-900 text-sm sm:text-base">{formatCurrencyCompact(sector.total_spending)}</span>
                                            <Tooltip text="Cash Released by Treasury (Exchequer Issues) Year-To-Date." />
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-end gap-1">
                                            <span className={`font-black text-sm sm:text-base ${pacingColor}`}>
                                                {sector.absorption_rate.toFixed(1)}%
                                            </span>
                                            <Tooltip text="% of the Annual Budget that has been released so far." />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-1 relative">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                    style={{ width: `${widthPercent}%` }}
                                ></div>
                                {/* Average Marker (Only show if sorting by %) */}
                                {!isCashSort && (
                                    <div
                                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900 z-10 opacity-30"
                                        style={{ left: `${avgUtilization}%` }}
                                        title={`Average: ${avgUtilization.toFixed(1)}%`}
                                    ></div>
                                )}
                            </div>

                            {/* Bottom Row */}
                            <div className="flex justify-between text-[10px] sm:text-xs text-gray-400 font-medium gap-2">
                                <span className="truncate">
                                    {isCashSort
                                        ? `Utilization: ${sector.absorption_rate.toFixed(1)}%`
                                        : `Cash: ${formatCurrencyCompact(sector.total_spending)}`
                                    }
                                </span>
                                <span className={`${pacingColor} shrink-0`}>{pacingLabel}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- FOOTER --- */}
            {data.length > 5 && (
                <button
                    onClick={() => setShowAll(!showAll)}
                    className="w-full py-3 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"
                >
                    {showAll ? <><ChevronUp size={14} /> Collapse</> : <><ChevronDown size={14} /> View All Sectors</>}
                </button>
            )}
        </div>
    );
};

export default SectorSummaryTable;