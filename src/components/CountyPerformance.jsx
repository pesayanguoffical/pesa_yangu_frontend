import React, { useState, useMemo } from 'react';
import { Search, ExternalLink, AlertTriangle, CheckCircle, Plane, HardHat, Users, ChevronDown, Briefcase } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import ShareableCard from './ShareableCard';
import InfoTooltip from './InfoTooltip';
import DataDisclaimer from './DataDisclaimer';

// --- UTILS ---
const formatBillions = (num) => {
  if (!num && num !== 0) return "N/A";
  if (num >= 1000000000) return `${(num / 1000000000).toFixed(2)}B`;
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
  return num.toLocaleString();
};

const formatMoney = (num) => {
  if (!num && num !== 0) return "0";
  return num.toLocaleString('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 });
};

const CountyPerformance = ({ annualData, insightsData }) => {
  const [sortBy, setSortBy] = useState('wage_high');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCounty, setSelectedCounty] = useState(null);
  const [visibleCount, setVisibleCount] = useState(10);

  // --- 1. ROBUST DATA MERGE & VALIDATION ---
  const processedData = useMemo(() => {
    if (!annualData || !Array.isArray(annualData)) return [];

    // Safe Merge - combine stalled projects from BOTH sources
    const merged = annualData.map((annual) => {
      const insight = insightsData?.find(i => i.county === annual.county) || {};
      return {
        ...annual,
        ...insight,
        expenditure: annual.expenditure || { wage_bill: { percent_of_revenue: 0 }, development: { percent_of_total_spend: 0 } },
        liabilities: annual.liabilities || { pending_bills_total: 0 },
        travel_top_10: insight.travel_top_10 || [],
        // Merge stalled_projects from annual data AND stalled_projects_top_10 from insights data
        stalled_projects: (() => {
          let allProjects = [...(annual.stalled_projects || []), ...(insight.stalled_projects_top_10 || [])];

          // Helper to get sunk cost
          const getSunk = (p) => p.amount_sunk != null ? p.amount_sunk : (p.amount_paid != null ? p.amount_paid : 0);

          // Deduplicate
          const uniqueProjects = [];
          allProjects.forEach(p => {
            const pName = (p.project_name || p.name || "").trim().toLowerCase();
            const pAmount = getSunk(p);

            // Skip if sunk cost is 0 (User Request: filter out if sunk cost is 0)
            if (pAmount === 0) return;

            const existingIdx = uniqueProjects.findIndex(existing => {
              const eName = (existing.project_name || existing.name || "").trim().toLowerCase();
              const eAmount = getSunk(existing);

              // Condition: Similar Name AND Exact Amount
              // Check if one name contains the other (and length is sufficient to avoid false positives like "Road")
              const nameSim = (pName.includes(eName) || eName.includes(pName)) && pName.length > 3 && eName.length > 3;
              const amountSim = Math.abs(pAmount - eAmount) < 1;

              return nameSim && amountSim;
            });

            if (existingIdx >= 0) {
              // Merge properties, prefer current 'p' if it has more info, or just keep existing
              // Actually, let's merge p into existing
              uniqueProjects[existingIdx] = { ...uniqueProjects[existingIdx], ...p };
            } else {
              uniqueProjects.push(p);
            }
          });

          return uniqueProjects;
        })(),
        fiscal_red_flags: insight.fiscal_red_flags || []
      };
    });

    // Filtering
    const filtered = merged.filter(c => c.county && c.county.toLowerCase().includes((searchTerm || '').toLowerCase()));

    // Sorting (Safe Access)
    return filtered.sort((a, b) => {
      const getWage = (obj) => obj?.expenditure?.wage_bill?.percent_of_revenue || 0;
      const getDev = (obj) => obj?.expenditure?.development?.percent_of_total_spend || 0;
      const getDebt = (obj) => obj?.liabilities?.pending_bills_total || 0;

      switch (sortBy) {
        case 'wage_high': return getWage(b) - getWage(a);
        case 'wage_low': return getWage(a) - getWage(b);
        case 'dev_high': return getDev(b) - getDev(a);
        case 'pending_high': return getDebt(b) - getDebt(a);
        case 'sunk_high': {
          const getSunk = (obj) => (obj.stalled_projects || []).reduce((acc, p) => {
            const sunk = p.amount_sunk != null ? p.amount_sunk : (p.amount_paid != null ? p.amount_paid : 0);
            return acc + sunk;
          }, 0);
          return getSunk(b) - getSunk(a);
        }
        default: return 0;
      }
    });
  }, [annualData, insightsData, sortBy, searchTerm]);

  // Chart Helper
  const getComplianceData = (county) => {
    if (!county?.expenditure) return [];
    return [
      { name: 'Wage Bill', value: county.expenditure.wage_bill?.percent_of_revenue || 0, limit: 35 },
      { name: 'Development', value: county.expenditure.development?.percent_of_total_spend || 0, limit: 30 }
    ];
  };

  const handleLoadMore = () => setVisibleCount(prev => prev + 10);

  return (
    <div className="space-y-6">
      {/* --- CONTROLS --- */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Find your county..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-blue-500 transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="w-full md:w-auto p-3 border border-gray-200 rounded-lg bg-gray-50 text-sm font-medium outline-none cursor-pointer"
          onChange={(e) => setSortBy(e.target.value)}
          value={sortBy}
        >
          <option value="wage_high">Sort: Highest Wage Bill</option>
          <option value="wage_low">Sort: Lowest Wage Bill</option>
          <option value="dev_high">Sort: Highest Development</option>
          <option value="pending_high">Sort: Highest Debt</option>
          <option value="sunk_high">Sort: Highest Sunk Cost</option>
        </select>
      </div>

      {/* --- GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {processedData.slice(0, visibleCount).map((county) => {
          if (!county?.expenditure?.wage_bill) return null;
          const wageBill = county.expenditure.wage_bill.percent_of_revenue;
          const isWageHigh = wageBill > 35;
          return (
            <div
              key={county.county}
              onClick={() => setSelectedCounty(county)}
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-black text-xl text-slate-800">{county.county}</h3>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded font-mono">Pg. {county.source_page}</span>
              </div>
              <div className="space-y-4">
                {/* Wage Bill Meter */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500 font-medium">Wage Bill Burden</span>
                    <span className={`font-bold ${isWageHigh ? 'text-red-600' : 'text-green-600'}`}>{wageBill.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${isWageHigh ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(wageBill, 100)}%` }} />
                  </div>
                  {isWageHigh && (
                    <div className="text-[10px] text-red-500 font-bold mt-1 flex items-center gap-1">
                      <AlertTriangle size={10} /> Above 35% Limit
                    </div>
                  )}
                </div>
                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-50">
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-[10px] text-gray-400 uppercase">Dev Spend</p>
                    <p className="text-sm font-bold text-slate-700">{county.expenditure.development?.percent_of_total_spend.toFixed(1)}%</p>
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-[10px] text-gray-400 uppercase">Pending Bills</p>
                    <p className="text-sm font-bold text-red-600">{formatBillions(county.liabilities?.pending_bills_total)}</p>
                  </div>
                </div>
                {/* Insight Teaser */}
                {county.travel_top_10?.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-50 flex items-center gap-2 text-xs text-blue-600 font-medium">
                    <Plane size={12} />
                    <span>{county.travel_top_10.length} Foreign Trips Found</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visibleCount < processedData.length && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleLoadMore}
            className="flex items-center gap-2 bg-white border border-gray-300 px-6 py-3 rounded-full text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm"
          >
            <ChevronDown size={16} /> Load More
          </button>
        </div>
      )}

      {/* --- DEEP DIVE MODAL --- */}
      {selectedCounty && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-[95%] md:w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-gray-200 relative">
            <button
              onClick={() => setSelectedCounty(null)}
              className="absolute top-4 right-4 z-[110] p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
            >✕</button>
            <ShareableCard title={`${selectedCounty.county} County`} subtitle="Fiscal Performance Report (FY 2024/2025)">
              <div className="space-y-8">
                {/* SECTION 1: COMPLIANCE CHARTS */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Briefcase size={18} className="text-slate-500" /> Budget Compliance
                    </h3>
                    <div className="h-[250px] w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getComplianceData(selectedCounty)} layout="vertical">
                          <XAxis type="number" domain={[0, 100]} hide />
                          <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11, fontWeight: 'bold' }} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} wrapperStyle={{ zIndex: 1000 }} cursor={{ fill: 'transparent' }} />
                          <ReferenceLine x={35} stroke="red" strokeDasharray="3 3" />
                          <Bar dataKey="value" barSize={24} radius={[0, 4, 4, 0]}>
                            {getComplianceData(selectedCounty).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.value > entry.limit && entry.name === 'Wage Bill' ? '#ef4444' : entry.name === 'Development' && entry.value < 30 ? '#f97316' : '#22c55e'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  {/* Manual Payroll Warning */}
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Users size={18} className="text-slate-500" /> Payroll Integrity
                    </h3>
                    {selectedCounty.manual_payroll?.amount > 0 ? (
                      <div className="bg-red-50 border border-red-100 p-4 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="text-red-500 shrink-0" size={20} />
                          <div>
                            <p className="text-xl font-black text-red-600">{formatMoney(selectedCounty.manual_payroll.amount)}</p>
                            <p className="text-xs text-red-800 mt-1 font-bold">Paid via Manual Payroll (Ghost Worker Risk)</p>
                            <p className="text-[10px] text-red-600 mt-1 italic">{selectedCounty.manual_payroll.narrative}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-green-50 border border-green-100 p-4 rounded-lg flex items-center gap-2 text-green-800 text-sm">
                        <CheckCircle size={16} />
                        <span>Payroll seems automated and compliant.</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* SECTION 2: FOREIGN TRAVEL */}
                {selectedCounty.travel_top_10?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                      <Plane size={18} className="text-blue-500" /> Foreign Travel Log
                    </h3>
                    <div className="overflow-x-auto w-full border rounded-lg border-gray-200">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-gray-100 text-gray-600 font-bold">
                          <tr>
                            <th className="p-3 border-b">Destination</th>
                            <th className="p-3 border-b">Purpose</th>
                            <th className="p-3 border-b text-center">Ppl</th>
                            <th className="p-3 border-b text-right">Total Cost</th>
                            <th className="p-3 border-b text-right bg-blue-50">Cost/Person</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {selectedCounty.travel_top_10.map((trip, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="p-3 font-bold text-slate-700">{trip.destination}</td>
                              <td className="p-3 text-gray-500 truncate max-w-[200px]" title={trip.purpose}>{trip.purpose}</td>
                              <td className="p-3 text-center font-mono">{trip.officers_count}</td>
                              <td className="p-3 text-right font-mono font-medium">{formatMoney(trip.total_cost)}</td>
                              <td className="p-3 text-right font-mono font-bold text-blue-600 bg-blue-50/30">{formatMoney(trip.cost_per_person)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* SECTION 3: STALLED PROJECTS */}
                <div>
                  <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <HardHat size={18} className="text-orange-500" /> Stalled Projects
                  </h3>
                  {selectedCounty.stalled_projects?.length > 0 ? (
                    <div className="overflow-x-auto w-full border rounded-lg border-gray-200 max-h-[300px] overflow-y-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-gray-100 text-gray-600 font-bold sticky top-0 z-10">
                          <tr>
                            <th className="p-3 border-b">Project Name</th>
                            <th className="p-3 border-b">Status</th>
                            <th className="p-3 border-b text-right">Budget</th>
                            <th className="p-3 border-b text-right">Sunk Cost</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {selectedCounty.stalled_projects
                            .sort((a, b) => {
                              const sunkA = a.amount_sunk != null ? a.amount_sunk : (a.amount_paid != null ? a.amount_paid : 0);
                              const sunkB = b.amount_sunk != null ? b.amount_sunk : (b.amount_paid != null ? b.amount_paid : 0);
                              return sunkB - sunkA;
                            })
                            .map((proj, idx) => {
                              const budget = proj.budget_allocation || 0;
                              const sunk = proj.amount_sunk != null ? proj.amount_sunk : (proj.amount_paid != null ? proj.amount_paid : 0);
                              return (
                                <tr key={idx} className="hover:bg-gray-50">
                                  <td className="p-3 font-medium text-slate-700">
                                    {proj.project_name || proj.name}
                                    {proj.reason && <span className="block text-[10px] text-red-400 italic mt-0.5">{proj.reason}</span>}
                                  </td>
                                  <td className="p-3">
                                    <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700">
                                      {proj.completion_status || 'Stalled'}
                                    </span>
                                  </td>
                                  <td className="p-3 text-right font-mono text-blue-600 font-medium">
                                    {budget > 0 ? formatMoney(budget) : '-'}
                                  </td>
                                  <td className="p-3 text-right font-mono text-slate-800 font-bold">
                                    {formatMoney(sunk)}
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg text-gray-500 text-sm italic">
                      No stalled projects explicitly reported.
                    </div>
                  )}
                </div>

                {/* SECTION 4: RED FLAGS */}
                {selectedCounty.fiscal_red_flags?.length > 0 && (
                  <div className="bg-red-50 border border-red-100 p-5 rounded-xl">
                    <h3 className="font-bold text-red-800 mb-2 flex items-center gap-2">
                      <AlertTriangle size={18} /> Fiscal Red Flags
                    </h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {selectedCounty.fiscal_red_flags.map((flag, idx) => (
                        <li key={idx} className="text-xs text-red-700 font-medium">{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <DataDisclaimer />
              </div>
            </ShareableCard>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountyPerformance;