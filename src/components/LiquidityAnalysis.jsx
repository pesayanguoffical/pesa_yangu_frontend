import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { RefreshCw, Landmark, ArrowRight } from 'lucide-react';

const LiquidityAnalysis = ({ stats, data }) => {
  // 1. GET DYNAMIC DATA
  // We look for the Rollover data for the selected month
  const currentMonthRows = data.filter(item => item.Date === stats.date);

  // Find Net Borrowing (New Cash)
  const netBorrowing = stats.borrowing.domestic.actual;

  // Find Rollover (Refinancing)
  // Note: If your CSV has a specific row for 'REV_DOMESTIC_ROLLOVER', use it.
  // If not, we estimate it based on the text notes you usually get.
  // For now, let's assume the CSV has it, or default to a static ratio if missing to prevent crash.
  const rolloverRow = currentMonthRows.find(item => item.Vote_Code === 'REV_DOMESTIC_ROLLOVER');
  const rolloverAmount = rolloverRow ? rolloverRow.Cumulative_Actual : 463510480597; // Defaulting to your Sept figure if missing

  const totalBorrowed = netBorrowing + rolloverAmount;

  // Calculate % for the Insight Text
  const rolloverPercent = totalBorrowed > 0 ? ((rolloverAmount / totalBorrowed) * 100).toFixed(0) : 0;

  const chartData = [
    { name: 'Money for Budget', value: netBorrowing, color: '#10B981' }, // Green
    { name: 'Paid Old Loans', value: rolloverAmount, color: '#94A3B8' } // Grey
  ];

  // 2. BALANCE TREND
  // Extract closing balances for the sparkline
  const balanceData = data
    .filter(item => item.Vote_Code === 'REV_CLOSING_BALANCE')
    .sort((a, b) => new Date(a.Date) - new Date(b.Date))
    .map(item => ({
      name: new Date(item.Date).toLocaleString('default', { month: 'short' }),
      balance: item.Cumulative_Actual
    }));

  const formatBillions = (val) => `KES ${(val / 1000000000).toFixed(1)} B`;

  return (
    <div className="grid md:grid-cols-2 gap-6 mb-8">

      {/* CARD 1: THE TREADMILL (Simplified) */}
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-gray-500">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <RefreshCw size={20} className="text-gray-500"/> The Debt Cycle
        </h3>
        <p className="text-xs text-gray-500 mb-4">Where did the borrowed money go?</p>

        <div className="flex items-center gap-4">
          <div className="h-32 w-32 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} innerRadius={25} outerRadius={40} paddingAngle={5} dataKey="value">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatBillions(val)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
              <span className="text-xs font-bold text-gray-400">{rolloverPercent}%</span>
            </div>
          </div>

          <div className="space-y-3 flex-1">
            <div className="border-b pb-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total Loan Taken</span>
                <span className="font-bold text-gray-900">{formatBillions(totalBorrowed)}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-gray-400"></div> Paid Old Loans</span>
                <span className="font-mono">{formatBillions(rolloverAmount)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Money for Budget</span>
                <span className="font-mono font-bold text-green-600">{formatBillions(netBorrowing)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* DYNAMIC INSIGHT */}
        <div className="mt-4 bg-gray-100 p-3 rounded-lg text-xs text-gray-700 flex gap-2 items-start">
          <ArrowRight size={16} className="shrink-0 mt-0.5"/>
          <p>
            We borrowed <b>{formatBillions(totalBorrowed)}</b>, but <b>{rolloverPercent}%</b> of it never left the bank. It was used immediately to pay off previous debts.
          </p>
        </div>
      </div>

      {/* CARD 2: IDLE CASH (Simplified) */}
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Landmark size={20} className="text-blue-500"/> Cash in the Bank
          </h3>
          <p className="text-xs text-gray-500 mb-2">Unspent money sitting in the Exchequer</p>
        </div>

        <div className="h-24 w-full my-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={balanceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 10}} />
              <YAxis hide />
              <Tooltip formatter={(val) => formatBillions(val)} />
              <Area type="monotone" dataKey="balance" stroke="#3B82F6" fill="#DBEAFE" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <span className="text-xs text-gray-400">Current Balance</span>
            <div className="text-2xl font-black text-blue-600">
              {balanceData.length > 0 ? formatBillions(balanceData[balanceData.length - 1].balance) : "0 B"}
            </div>
          </div>
          <div className="text-right w-1/2">
             <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">
               Money available for distribution
             </span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default LiquidityAnalysis;