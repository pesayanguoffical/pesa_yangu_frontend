import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, TrendingDown } from 'lucide-react';

const DebtInsights = ({ stats }) => {
  // Dynamic Data for the chart
  const comparisonData = [
    { name: 'Projects (Dev)', value: stats.devSpend, color: '#10B981' }, // Green
    { name: 'Debt Payment', value: stats.debtSpend, color: '#EF4444' },  // Red
  ];

  const formatBillions = (val) => `KES ${(val / 1000000000).toFixed(1)} B`;
  const ratio = stats.debtRatio.toFixed(1);

  // Status Logic
  const isCritical = stats.debtRatio > 50;

  return (
    <div className={`bg-white rounded-xl shadow-lg border-t-4 p-6 mb-6 ${isCritical ? 'border-red-600' : 'border-green-600'}`}>
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            {isCritical && <AlertTriangle className="text-red-600" size={24} />}
            The Debt Burden
          </h2>
          <p className="text-gray-500 text-sm">Tax vs Debt (Selected Month)</p>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${isCritical ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {isCritical ? 'CRITICAL' : 'STABLE'}
        </span>
      </div>

      {/* The Big Stat */}
      <div className="mb-6">
        <div className="text-4xl font-black text-gray-900 mb-1">
          {ratio}%
        </div>
        <p className="text-gray-600 text-sm">
          of Tax Revenue collected this month was used to pay debt.
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-4 rounded-full mt-3 relative overflow-hidden">
          <div
            className={`${isCritical ? 'bg-red-600' : 'bg-green-600'} h-full absolute top-0 left-0 transition-all duration-500`}
            style={{ width: `${Math.min(stats.debtRatio, 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Tax Collected: {formatBillions(stats.taxRevenue)}</span>
          <span>Debt Paid: {formatBillions(stats.debtSpend)}</span>
        </div>
      </div>

      {/* Debt vs Development Chart */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-bold text-gray-700 mb-2">Priorities: Debt vs. Development</h3>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={comparisonData} barSize={20}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
              <Tooltip formatter={(val) => formatBillions(val)} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {comparisonData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dynamic Contextual Footer */}
        <div className="bg-red-50 p-3 rounded mt-2 text-sm text-red-900 flex items-start gap-2">
          <TrendingDown size={18} />
          <span>
            This month, we spent <b>{stats.debtMultiplier.toFixed(1)}x</b> more on paying lenders than on Development projects.
          </span>
        </div>
      </div>
    </div>
  );
};

export default DebtInsights;