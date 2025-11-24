import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Info } from 'lucide-react';
import revenueRaw from '../data/dashboard_data.json';

const RevenueChart = ({ timelineData, isWrapped = false }) => {
  const revenueData = revenueRaw.revenue_data || [];

  const chartData = useMemo(() => {
    if (!timelineData || !revenueData) return [];

    // 1. Calculate Monthly Spending (Already Deltas from Python)
    const spendingByDate = {};
    timelineData.forEach(row => {
        if (!spendingByDate[row.date]) spendingByDate[row.date] = 0;
        spendingByDate[row.date] += (row.monthly_spend || 0);
    });

    // 2. Calculate Monthly Revenue (Must Calculate Deltas Here)
    // Sort raw revenue by date first
    const sortedRevenue = [...revenueData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const revenueByDate = {};

    sortedRevenue.forEach((row, index) => {
        const currentTotal = (row.tax_collected || 0) + (row.non_tax_collected || 0);

        if (index === 0) {
            // First month (July) is just the total
            revenueByDate[row.date] = currentTotal;
        } else {
            // Subsequent months = Current Cumulative - Previous Cumulative
            const prevRow = sortedRevenue[index - 1];
            const prevTotal = (prevRow.tax_collected || 0) + (prevRow.non_tax_collected || 0);
            const delta = currentTotal - prevTotal;
            // Prevent negatives if data corrections happened
            revenueByDate[row.date] = delta > 0 ? delta : 0;
        }
    });

    // 3. Merge and Format
    const allDates = [...new Set([...Object.keys(spendingByDate), ...Object.keys(revenueByDate)])].sort();

    return allDates.map(date => {
        if (date < '2025-07-01') return null;

        const rev = revenueByDate[date] || 0;
        const exp = spendingByDate[date] || 0;

        return {
            name: new Date(date).toLocaleString('default', { month: 'short' }),
            Revenue: Number((rev / 1e9).toFixed(2)),
            Expenditure: Number((exp / 1e9).toFixed(2))
        };
    }).filter(Boolean);
  }, [timelineData, revenueData]);

  const ChartContent = (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
          <Tooltip
            formatter={(value) => [`KSh ${value} B`, '']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend />
          <Bar dataKey="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={30} />
          <Bar dataKey="Expenditure" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  if (isWrapped) return ChartContent;

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
      <div className="mb-4">
        <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
          Money In vs. Money Out
          <Info size={14} className="text-gray-400" />
        </h3>
      </div>
      {ChartContent}
    </div>
  );
};

export default RevenueChart;