import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, ArrowRight, Zap, AlertCircle } from 'lucide-react';
import tokenData from '../data/token_prices.json';

const TokenAnalytics = () => {
    // Analytics Logic
    const stats = useMemo(() => {
        // Sort newest first
        const sorted = [...tokenData].sort((a, b) => new Date(b.month) - new Date(a.month));
        const current = sorted[0];
        const prev = sorted[1];

        if (!current || !prev) return null;

        // 1. Calculate Total Cost per Unit (Pre-VAT + VAT)
        const getCost = (m) => (m.base_tariff + m.fuel_charge + m.forex_charge + m.inflation_adjustment + m.wrma_levy) * (1 + m.vat_rate);

        const currCost = getCost(current);
        const prevCost = getCost(prev);

        // 2. Percentage Change
        const pctChange = ((currCost - prevCost) / prevCost) * 100;

        // 3. Purchasing Power (1000 Bob)
        const unitsNow = 1000 / currCost;
        const unitsPrev = 1000 / prevCost;
        const unitDiff = unitsNow - unitsPrev;

        // 4. Identify the "Driver" (What changed the most?)
        const changes = [
            { name: 'Fuel Charge', diff: current.fuel_charge - prev.fuel_charge },
            { name: 'Forex Charge', diff: current.forex_charge - prev.forex_charge }
        ];
        // Sort by absolute change magnitude descending
        const driver = changes.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];

        return {
            month: new Date(current.month).toLocaleString('default', { month: 'short', year: 'numeric' }),
            currCost,
            pctChange,
            unitsNow,
            unitDiff,
            driver
        };
    }, []);

    if (!stats) return null;

    const isBad = stats.pctChange > 0; // Price went up

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

            {/* CARD 1: PRICE VELOCITY */}
            <div className={`p-4 rounded-xl border flex items-center justify-between ${isBad ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                <div>
                    <p className="text-xs font-bold uppercase text-slate-500">Price Trend ({stats.month})</p>
                    <div className="flex items-center gap-2">
                        <span className={`text-2xl font-black ${isBad ? 'text-red-600' : 'text-green-600'}`}>
                            {Math.abs(stats.pctChange).toFixed(1)}%
                        </span>
                        {isBad ? <TrendingUp className="text-red-500" /> : <TrendingDown className="text-green-500" />}
                    </div>
                    <p className={`text-xs font-medium ${isBad ? 'text-red-700' : 'text-green-700'}`}>
                        {isBad ? 'Tokens got more expensive' : 'Tokens got cheaper'}
                    </p>
                </div>
            </div>

            {/* CARD 2: PURCHASING POWER */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
                <div>
                    <p className="text-xs font-bold uppercase text-slate-500">1,000 Bob Power</p>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-slate-800">{stats.unitsNow.toFixed(1)}</span>
                        <span className="text-sm font-bold text-slate-400">Units</span>
                    </div>
                    <p className={`text-xs font-bold flex items-center gap-1 ${stats.unitDiff < 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {stats.unitDiff > 0 ? '+' : ''}{stats.unitDiff.toFixed(1)} Units vs last month
                    </p>
                </div>
                <div className="bg-slate-100 p-2 rounded-full">
                    <Zap className="text-yellow-500 fill-yellow-500" size={24} />
                </div>
            </div>

            {/* CARD 3: THE CULPRIT */}
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-1">
                    <AlertCircle size={14} className="text-blue-500" />
                    <p className="text-xs font-bold uppercase text-blue-600">Main Driver</p>
                </div>
                <p className="text-sm text-blue-800 leading-tight">
                    <span className="font-black">{stats.driver.name}</span> shifted by{' '}
                    <span className={`font-bold ${stats.driver.diff > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {stats.driver.diff > 0 ? '+' : ''}{stats.driver.diff.toFixed(2)}
                    </span>
                </p>
                <p className="text-[10px] text-blue-400 mt-1">
                    This caused the biggest impact on your bill.
                </p>
            </div>
        </div>
    );
};

export default TokenAnalytics;