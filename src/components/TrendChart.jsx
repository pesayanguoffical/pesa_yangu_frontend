import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TrendChart = ({ timelineData, isWrapped = false }) => {
  const chartData = useMemo(() => {
    if (!timelineData || timelineData.length === 0) return [];

    // 1. Filter for the Current Fiscal Year Only (Assume data starting July 2025 is the current FY)
    // Adjust '2025' to '2024' if your current data starts earlier.
    const currentFYData = timelineData.filter(row => row.date >= '2025-07-01');

    const grouped = {};

    currentFYData.forEach(row => {
      const dateStr = row.date;
      const type = row.type;

      if (!grouped[dateStr]) {
        grouped[dateStr] = {
          date: dateStr,
          name: new Date(dateStr).toLocaleString('default', { month: 'short' }), // e.g., "Aug"
          Debt: 0,
          Development: 0
        };
      }

      // 2. Sum specific categories
      if (type === 'Debt_Service_Payment') {
        grouped[dateStr].Debt += (row.cumulative_spend || 0);
      } else if (type === 'Development') {
        grouped[dateStr].Development += (row.cumulative_spend || 0);
      }
    });

    // 3. Convert to Billions and sort by Date
    return Object.values(grouped)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(item => ({
        name: item.name,
        "Debt Repayment": Number((item.Debt / 1_000_000_000).toFixed(2)),
        "Development Projects": Number((item.Development / 1_000_000_000).toFixed(2)),
      }));
  }, [timelineData]);

  if (chartData.length === 0) return null;

  const ChartContent = (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#64748b' }}
            interval={0}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#64748b' }}
            width={35}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value, name) => [`KES ${value} B`, name]}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />

          <Line
            type="monotone"
            dataKey="Debt Repayment"
            stroke="#ef4444" // Red for Debt
            strokeWidth={3}
            dot={{ r: 4, fill: '#ef4444' }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="Development Projects"
            stroke="#22c55e" // Green for Development
            strokeWidth={3}
            dot={{ r: 4, fill: '#22c55e' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  if (isWrapped) return ChartContent;

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
      <div className="mb-4">
        <h3 className="font-bold text-gray-800 text-lg">The Race: Paying Debt vs. Building Kenya</h3>
        <p className="text-xs text-gray-500">
          Are we spending more on paying back loans (Red) or building new projects (Green)?
        </p>
      </div>

      {ChartContent}
    </div>
  );
};

export default TrendChart;