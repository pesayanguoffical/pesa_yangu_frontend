// src/components/MinistryList.jsx

import React, { useMemo } from 'react';

const formatCurrency = (value) => new Intl.NumberFormat('en-KE').format(value);

const MinistryList = ({ data, date }) => {
    // Filter the data just for the latest month
    const latestMonthData = useMemo(() => {
        return data
            .filter(item => item.date === date && (item.monthly_recurrent > 0 || item.monthly_development > 0))
            .sort((a,b) => (b.monthly_recurrent + b.monthly_development) - (a.monthly_recurrent + a.monthly_development)); // Sort by highest spenders
    }, [data, date]);

    if (latestMonthData.length === 0) {
        return <div className="bg-white p-4 rounded-lg shadow"><p>No spending data for this sector in the selected period.</p></div>
    }

    return (
        <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-bold mb-4">Detailed Spending for {new Date(date).toLocaleString('default', { month: 'long' })}</h3>
            <div className="max-h-96 overflow-y-auto">
                <ul className="divide-y divide-gray-200">
                    {latestMonthData.map((item) => (
                        <li key={item.vote_code} className="py-3">
                            <p className="font-semibold text-gray-800">{item.entity_name}</p>
                            <div className="flex justify-between text-sm mt-1">
                                <span className="text-gray-600">Monthly Spending:</span>
                                <span className="font-mono font-bold">Ksh {formatCurrency(item.monthly_recurrent + item.monthly_development)}</span>
                            </div>
                            <div className="flex justify-between text-xs mt-1">
                                <span className="text-gray-500">Sector:</span>
                                <span className="bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full">{item.sector}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default MinistryList;