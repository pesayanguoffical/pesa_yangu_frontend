import React, { useState, useMemo } from 'react';
import { Zap, Fuel, Banknote, Droplets, Info, ArrowRight, TrendingUp, TrendingDown, History } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import tokenData from '../data/token_prices.json';

// --- CUSTOM TOOLTIP ---
const InfoPopup = ({ title, text }) => (
    <div className="group relative inline-block ml-1">
        <Info size={14} className="text-gray-400 cursor-help hover:text-blue-500" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 text-white text-xs rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
            <span className="block font-bold text-yellow-400 mb-1">{title}</span>
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
        </div>
    </div>
);

const TokenBreakdown = () => {
    const [amount, setAmount] = useState(1000); // User Input
    const [viewMode, setViewMode] = useState('calculator'); // 'calculator' or 'trends'

    // 1. GET DATA (Latest vs Previous)
    const { latest, previous, history } = useMemo(() => {
        // Sort by date descending
        const sorted = [...tokenData].sort((a, b) => new Date(b.month) - new Date(a.month));

        // Calculate Total Cost Per Unit for each month (for the chart)
        const historyWithCosts = sorted.map(m => {
            const costBeforeVat = m.base_tariff + m.fuel_charge + m.forex_charge + m.inflation_adjustment + m.wrma_levy;
            const totalCost = costBeforeVat * (1 + m.vat_rate);
            return {
                ...m,
                monthName: new Date(m.month).toLocaleString('default', { month: 'short' }),
                totalCost: Number(totalCost.toFixed(2)),
                unitsFor1000: Number((1000 / totalCost).toFixed(1))
            };
        }).reverse(); // Oldest to newest for chart

        return {
            latest: sorted[0],
            previous: sorted[1],
            history: historyWithCosts
        };
    }, []);

    if (!latest) return <div>No Token Data</div>;

    // 2. CALCULATOR LOGIC (Dynamic based on JSON)
    const costBeforeVat = latest.base_tariff + latest.fuel_charge + latest.forex_charge + latest.inflation_adjustment + latest.wrma_levy;
    const totalCostPerUnit = costBeforeVat * (1 + latest.vat_rate);
    const units = amount / totalCostPerUnit;

    const breakdown = {
        base: units * latest.base_tariff,
        fuel: units * latest.fuel_charge,
        forex: units * latest.forex_charge,
        levies: units * (latest.inflation_adjustment + latest.wrma_levy),
        vat: amount - (units * costBeforeVat)
    };

    // 3. COMPARISON LOGIC
    const prevCost = previous ? (previous.base_tariff + previous.fuel_charge + previous.forex_charge + previous.inflation_adjustment + previous.wrma_levy) * (1 + previous.vat_rate) : totalCostPerUnit;
    const priceChange = ((totalCostPerUnit - prevCost) / prevCost) * 100;
    const isMoreExpensive = priceChange > 0;

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            {/* HEADER */}
            <div className="flex justify-between items-start mb-6 border-b pb-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                        <Zap className="text-yellow-500 fill-yellow-500" />
                        The Token Decoder
                    </h2>
                    <p className="text-sm text-gray-500">
                        Rates for <span className="font-bold text-slate-700">{new Date(latest.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                    </p>
                </div>

                {/* View Toggle */}
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setViewMode('calculator')}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${viewMode === 'calculator' ? 'bg-white shadow text-slate-800' : 'text-gray-500'}`}
                    >
                        Calculator
                    </button>
                    <button
                        onClick={() => setViewMode('trends')}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${viewMode === 'trends' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                    >
                        Price Trends
                    </button>
                </div>
            </div>

            {viewMode === 'calculator' ? (
                <>
                    {/* INPUT SECTION */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-full">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                                I bought tokens worth:
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">KSh</span>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    className="w-full pl-12 pr-4 py-3 text-lg font-black text-slate-800 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        <ArrowRight className="text-slate-300 hidden sm:block" />

                        <div className="w-full bg-slate-800 text-white p-3 rounded-lg text-center shadow-lg relative overflow-hidden">
                            <div className="relative z-10">
                                <span className="text-xs text-slate-400 uppercase font-bold block">You Received</span>
                                <span className="text-3xl font-black text-yellow-400">{units.toFixed(1)}</span>
                                <span className="text-sm font-bold text-slate-300 ml-1">Units</span>
                            </div>
                        </div>
                    </div>

                    {/* RECEIPT BREAKDOWN */}
                    <div className="space-y-3">
                        {/* 1. ACTUAL POWER */}
                        <div className="relative group">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span className="flex items-center gap-2 font-bold text-slate-700">
                                    <Zap size={16} className="text-slate-400" />
                                    Actual Power Cost
                                    <InfoPopup title="Base Tariff" text="This pays KPLC for distribution and maintenance." />
                                </span>
                                <span className="font-mono font-bold">{breakdown.base.toFixed(0)} Bob</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                <div className="h-full bg-slate-600" style={{ width: `${(breakdown.base / amount) * 100}%` }}></div>
                            </div>
                        </div>

                        {/* 2. FUEL CHARGE */}
                        <div className="relative group">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span className="flex items-center gap-2 font-bold text-slate-700">
                                    <Fuel size={16} className="text-orange-500" />
                                    The "Diesel" Tax
                                    <InfoPopup title={`Fuel Cost Charge (${latest.fuel_charge}/kWh)`} text="Money paid to thermal power plants to burn diesel. High when water levels are low." />
                                </span>
                                <span className="font-mono font-bold text-orange-600">-{breakdown.fuel.toFixed(0)} Bob</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                <div className="h-full bg-orange-500" style={{ width: `${(breakdown.fuel / amount) * 100}%` }}></div>
                            </div>
                        </div>

                        {/* 3. FOREX CHARGE */}
                        <div className="relative group">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span className="flex items-center gap-2 font-bold text-slate-700">
                                    <Banknote size={16} className="text-blue-500" />
                                    Weak Shilling Tax
                                    <InfoPopup title={`Forex Adjustment (${latest.forex_charge}/kWh)`} text="Directly linked to the Dollar exchange rate. If the Shilling drops, this goes up." />
                                </span>
                                <span className="font-mono font-bold text-blue-600">-{breakdown.forex.toFixed(0)} Bob</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${(breakdown.forex / amount) * 100}%` }}></div>
                            </div>
                        </div>

                        {/* 4. LEVIES */}
                        <div className="relative group">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span className="flex items-center gap-2 font-bold text-slate-700">
                                    <Droplets size={16} className="text-emerald-500" />
                                    Taxes & Levies
                                    <InfoPopup title="VAT (16%) + WRMA + EPRA" text="Government taxes and regulatory fees." />
                                </span>
                                <span className="font-mono font-bold text-emerald-600">-{(breakdown.vat + breakdown.levies).toFixed(0)} Bob</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500" style={{ width: `${((breakdown.vat + breakdown.levies) / amount) * 100}%` }}></div>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                /* TRENDS VIEW */
                <div className="animate-in fade-in duration-300">
                    <div className="flex justify-between items-center mb-4 bg-slate-50 p-4 rounded-lg">
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase">Price Change (MoM)</p>
                            <p className={`text-xl font-black flex items-center gap-1 ${isMoreExpensive ? 'text-red-600' : 'text-green-600'}`}>
                                {isMoreExpensive ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                {Math.abs(priceChange).toFixed(1)}% {isMoreExpensive ? 'Costlier' : 'Cheaper'}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-500 font-bold uppercase">1000 Bob Buys</p>
                            <p className="text-xl font-black text-slate-800">{history[history.length - 1].unitsFor1000} Units</p>
                            <p className="text-[10px] text-gray-400">vs {history[history.length - 2].unitsFor1000} last month</p>
                        </div>
                    </div>

                    {/* Added Clarity: Cost Per Unit */}
                    <div className="flex justify-between items-center mb-4 bg-white border border-gray-100 p-3 rounded-lg">
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold">Cost per Unit</p>
                            <p className="text-sm font-bold text-slate-700">KSh {history[history.length - 1].totalCost.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] text-gray-400 uppercase font-bold">Last Month</p>
                            <p className="text-sm font-bold text-slate-500">KSh {history[history.length - 2].totalCost.toFixed(2)}</p>
                        </div>
                    </div>

                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="monthName" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis hide domain={['auto', 'auto']} />
                                <RechartsTooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    labelStyle={{ color: '#64748b', fontWeight: 'bold', fontSize: '12px' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="unitsFor1000"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCost)"
                                    name="Units per 1K"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-center text-gray-400 mt-2">Historical Purchasing Power (Units per 1000 KSh)</p>
                </div>
            )}
        </div>
    );
};

export default TokenBreakdown;