import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import InfoTooltip from './InfoTooltip';

const formatCurrency = (value) => {
    if (value >= 1e12) return `${(value / 1e12).toFixed(1)}T`;
    if (value >= 1e9) return `${(value / 1e9).toFixed(0)}B`;
    return value;
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const gap = data.actual - data.target;
        const isMiss = gap < 0;

        return (
            <div className="bg-white p-3 border border-slate-200 shadow-xl rounded-lg text-xs z-50">
                <p className="font-bold text-slate-700 mb-2">{label}</p>
                <div className="space-y-1">
                    <p className="flex justify-between gap-4 text-gray-500">
                        <span>Target:</span>
                        <span className="font-mono">{formatCurrency(data.target)}</span>
                    </p>
                    <p className="flex justify-between gap-4 text-slate-800 font-bold">
                        <span>Collected:</span>
                        <span className="font-mono">{formatCurrency(data.actual)}</span>
                    </p>
                    <div className={`mt-2 pt-2 border-t border-gray-100 font-bold ${isMiss ? 'text-red-600' : 'text-emerald-600'}`}>
                        {isMiss ? 'MISSED' : 'BEAT'} by {formatCurrency(Math.abs(gap))}
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

const TaxPerformanceChart = ({ data }) => {
    if (!data || data.length === 0) return (
        <div className="p-6 text-center text-gray-400 text-sm">No Revenue Data Available</div>
    );

    // --- FIX: CALCULATE MONTHLY DELTAS ---
    const chartData = useMemo(() => {
        // 1. Sort by Date to ensure order
        const sorted = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));

        return sorted.map((item, index) => {
            let monthlyActual = item.tax_collected; // Default to current val

            // If not the first month (July), subtract previous month's cumulative
            if (index > 0) {
                const prevItem = sorted[index - 1];
                monthlyActual = item.tax_collected - prevItem.tax_collected;
            }

            // Safety check for data corrections (negatives)
            if (monthlyActual < 0) monthlyActual = 0;

            return {
                monthName: new Date(item.date).toLocaleString('default', { month: 'short' }),
                target: item.monthly_tax_target,
                actual: monthlyActual
            };
        });
    }, [data]);

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-full">
            <div className="mb-6 flex items-start justify-between">
                <div>
                    <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                        KRA Performance
                        <InfoTooltip text="Comparison of Actual Tax Collected vs. the Pro-rated Monthly Target (Annual Target / 12)." />
                    </h3>
                    <p className="text-sm text-gray-500">Target vs. Actual Collections</p>
                </div>
            </div>

            <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                            dataKey="monthName"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 11 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 10 }}
                            tickFormatter={(val) => `${(val/1e9).toFixed(0)}B`}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />

                        {/* Target Bar (Grey Background) */}
                        <Bar dataKey="target" fill="#f1f5f9" radius={[4, 4, 0, 0]} barSize={30} />

                        {/* Actual Bar (Colored) */}
                        <Bar dataKey="actual" radius={[4, 4, 0, 0]} barSize={30}>
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.actual >= entry.target ? '#10b981' : '#ef4444'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 flex gap-4 justify-center text-[10px] uppercase font-bold tracking-wide">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
                    <span className="text-gray-400">Target</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-emerald-700">Met Target</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-red-700">Missed</span>
                </div>
            </div>
        </div>
    );
};

export default TaxPerformanceChart;