import React from 'react';
import { PiggyBank, Briefcase, Building, Coins, AlertTriangle, CheckCircle, Info, CreditCard } from 'lucide-react';

// --- TOOLTIP COMPONENT ---
const Tooltip = ({ text }) => (
    <div className="group relative inline-block ml-1 align-middle">
        <Info size={14} className="text-gray-400 cursor-help hover:text-blue-500" />
        <div className="absolute bottom-full right-0 mb-2 w-56 p-3 bg-slate-900 text-white text-[11px] leading-relaxed rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
            {text}
            <div className="absolute top-full right-2 border-4 border-transparent border-t-slate-900"></div>
        </div>
    </div>
);

// --- WAFFLE CHART ---
const WaffleChart = ({ per100 }) => {
    if (!per100) return <div className="text-xs text-gray-400">No Data</div>;

    const safe = (val) => (!Number.isFinite(val) || val < 0) ? 0 : val;

    // Raw values relative to 100 Revenue
    let debt = safe(per100.debt);
    let recurrent = safe(per100.recurrent);
    let county = safe(per100.county);
    let dev = safe(per100.dev);

    const makeDots = (count, color) => Array(Math.floor(count)).fill(color);

    // Create ONE massive array of all spending dots
    // Priority Order: Debt -> Recurrent -> County -> Dev
    const allDots = [
        ...makeDots(debt, 'bg-red-600'),
        ...makeDots(recurrent, 'bg-orange-500'),
        ...makeDots(county, 'bg-emerald-500'),
        ...makeDots(dev, 'bg-blue-500')
    ];

    // 1. TAX WALLET (The first 100 dots)
    const taxDots = allDots.slice(0, 100);
    // Fill with gray if spending < 100
    while (taxDots.length < 100) taxDots.push('bg-gray-100');

    // 2. LOAN WALLET (The overflow dots)
    const loanDots = allDots.slice(100);

    return (
        <div className="w-full">
            {/* SECTION 1: TAX REVENUE (10x10 Grid) */}
            <div className="mb-1 flex justify-between items-end">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Paid by Tax</span>
                <span className="text-[10px] font-mono text-slate-400">100 Bob</span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm inline-block">
                <div className="grid grid-cols-10 gap-1.5 w-[180px]">
                    {taxDots.map((c, i) => <div key={`tax-${i}`} className={`w-3 h-3 rounded-full ${c}`} />)}
                </div>
            </div>

            {/* SECTION 2: LOAN REVENUE (The Overflow) */}
            {loanDots.length > 0 && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-500">
                    <div className="mb-1 flex justify-between items-center">
                        <div className="flex items-center gap-1.5 text-red-600">
                            <CreditCard size={12} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Paid by Loans</span>
                        </div>
                        <span className="text-[10px] font-mono text-red-500 font-bold">
                            {loanDots.length} Bob
                        </span>
                    </div>

                    <div className="bg-red-50 p-2 rounded-lg border border-red-100 shadow-inner">
                        <div className="flex flex-wrap gap-1.5 w-[180px]">
                            {loanDots.map((c, i) => (
                                <div key={`loan-${i}`} className={`w-3 h-3 rounded-full opacity-90 ring-1 ring-black/5 ${c}`} />
                            ))}
                        </div>
                    </div>
                    <p className="text-[10px] text-red-400 mt-1 italic text-center">
                        Every dot here is borrowed money.
                    </p>
                </div>
            )}
        </div>
    );
};

const TaxAllocationCard = ({ stats, isWrapped = false }) => {
    if (!stats) return <div className="bg-white p-6 rounded-xl shadow">Loading Data...</div>;

    const { per100, totalRevenue, totalSpentAbsolute } = stats;

    // Calculate Balance
    const balanceAbs = totalRevenue - totalSpentAbsolute;
    const isSurplus = balanceAbs >= 0;

    // Spending Ratio (e.g., 212%)
    const spendingRatio = (totalSpentAbsolute / totalRevenue) * 100;
    const balancePer100 = 100 - spendingRatio;

    const formatMoney = (val) => {
        const absVal = Math.abs(val);
        if (absVal >= 1e9) return `${(absVal / 1e9).toFixed(1)}B`;
        return absVal.toLocaleString();
    };

    const Content = (
        <div className="flex flex-col sm:flex-row gap-8">
            {/* Chart Column */}
            <div className="flex-none flex justify-center sm:justify-start">
                <div className="h-fit">
                    <WaffleChart per100={per100} />
                </div>
            </div>

            {/* Legend Column */}
            <div className="flex-1 space-y-4 min-w-0 pt-2">

                {/* Dynamic Header based on Fiscal Health */}
                <div className={`p-3 rounded-lg border flex gap-3 items-start ${isSurplus ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                    {isSurplus ? (
                        <CheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                    ) : (
                        <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={18} />
                    )}

                    <div className="text-xs w-full">
                        <div className="flex justify-between items-center mb-1">
                            <p className={`font-bold text-sm ${isSurplus ? 'text-emerald-800' : 'text-red-800'}`}>
                                {isSurplus ? 'Living Within Means' : 'Living on Debt'}
                            </p>
                            <span className={`font-mono font-black text-sm ${isSurplus ? 'text-emerald-700' : 'text-red-700'}`}>
                                {isSurplus ? '+' : ''}{Math.round(balancePer100)} Bob
                            </span>
                        </div>
                        <p className={`leading-relaxed ${isSurplus ? 'text-emerald-700' : 'text-red-700'}`}>
                            {isSurplus
                                ? "Great news! We collected more tax than we spent this month."
                                : `For every 100 Bob collected, we spent ${spendingRatio.toFixed(0)} Bob. The extra ${Math.abs(Math.round(balancePer100))} Bob was borrowed.`}
                        </p>
                    </div>
                </div>

                {/* Legend List */}
                <div className="space-y-1">
                    {[
                        { label: 'Debt Service', val: per100.debt, color: 'bg-red-600', sub: 'First Charge (CFS)' },
                        { label: 'Salaries/Ops', val: per100.recurrent, color: 'bg-orange-500', sub: 'Recurrent Exp' },
                        { label: 'Counties', val: per100.county, color: 'bg-emerald-500', sub: 'Equitable Share' },
                        { label: 'Development', val: per100.dev, color: 'bg-blue-500', sub: 'Projects' }
                    ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center border-b border-gray-50 py-2 last:border-0 hover:bg-gray-50 px-2 rounded transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${item.color} shrink-0 ring-2 ring-white shadow-sm`}></div>
                                <div className="truncate">
                                    <p className="text-sm font-bold text-gray-700 truncate">{item.label}</p>
                                    <p className="text-[10px] text-gray-400">{item.sub}</p>
                                </div>
                            </div>
                            <div className="text-right shrink-0 ml-2">
                                <span className="font-bold text-slate-900">{item.val ? item.val.toFixed(0) : 0}</span>
                                <span className="text-xs text-gray-500 ml-1">Bob</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    if (isWrapped) return Content;

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-full">
            <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                        Where Taxes Went
                        <Tooltip text="This chart normalizes spending to 100 Shillings. If the total is > 100, the extra dots represent spending funded by debt." />
                    </h2>
                    <p className="text-sm text-gray-500">Breakdown of every 100 Shillings collected</p>
                </div>
                <div className="text-right">
                    <span className="text-xs font-bold text-gray-400 uppercase">Revenue Collected</span>
                    <p className="font-mono font-bold text-slate-700">{formatMoney(totalRevenue)}</p>
                </div>
            </div>
            {Content}
        </div>
    );
};

export default TaxAllocationCard;