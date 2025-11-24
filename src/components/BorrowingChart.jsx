import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';

const BorrowingChart = ({ stats, isWrapped = false }) => {
  if (!stats || !stats.borrowing) return <div>Loading...</div>;

  const { domestic, external } = stats.borrowing;
  const timeProgress = stats.timeProgress; // e.g. 25 (for 25%)

  // Calculate the % of the Target borrowed so far
  const domPercent = (domestic.actual / domestic.target) * 100;
  const extPercent = (external.actual / external.target) * 100;

  const data = [
    {
      name: 'Domestic Debt',
      ActualAmount: domestic.actual,
      TargetAmount: domestic.target,
      Percent: domPercent,
      // We categorize status based on Time Progress
      status: domPercent > timeProgress + 10 ? 'Aggressive' : 'On Track'
    },
    {
      name: 'Ext. Financing (Loans/Grants)', // <--- HONEST LABEL
      ActualAmount: external.actual,
      TargetAmount: external.target,
      Percent: extPercent,
      status: extPercent > timeProgress + 10 ? 'Aggressive' : 'On Track'
    }
  ];

  const formatBillions = (val) => `${(val / 1000000000).toFixed(0)}B`;

  const ChartContent = (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(val) => `${val}%`} domain={[0, 100]} />
          <Tooltip
            cursor={{ fill: '#f3f4f6' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const d = payload[0].payload;
                return (
                  <div className="bg-white p-3 border shadow-lg rounded text-sm">
                    <p className="font-bold mb-1">{d.name}</p>
                    <p>Borrowed: <span className="font-mono font-bold">{formatBillions(d.ActualAmount)}</span></p>
                    <p>Year Target: <span className="font-mono">{formatBillions(d.TargetAmount)}</span></p>
                    <p className="mt-2 text-xs text-gray-500">
                      Progress: {d.Percent.toFixed(1)}% of Target
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <ReferenceLine y={timeProgress} stroke="#F59E0B" strokeDasharray="3 3" label={{ position: 'right', value: 'Time Elapsed', fill: '#F59E0B', fontSize: 10 }} />

          <Bar dataKey="Percent" name="% of Target Reached" radius={[4, 4, 0, 0]} barSize={40}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.Percent > timeProgress + 5 ? '#EF4444' : '#10B981'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  if (isWrapped) return ChartContent;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full flex flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800">Borrowing Velocity</h3>
        <p className="text-xs text-gray-500">
          The dashed line is <span className="text-amber-600 font-bold">Time Passed ({timeProgress.toFixed(0)}%)</span>.
          If bars are higher, we are borrowing faster than time is moving.
        </p>
      </div>
      {ChartContent}

      <div className="mt-4 text-xs bg-blue-50 text-blue-800 p-2 rounded">
        <strong>Note:</strong> External Financing includes both Loans and Grants, as reported in the Kenya Gazette.
      </div>
    </div>
  );
};

export default BorrowingChart;