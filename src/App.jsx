import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import {
  Filter, Calendar, Table as TableIcon, LayoutDashboard,
  Map, Wallet, TrendingUp, TrendingDown
} from 'lucide-react';

// --- STANDARD IMPORTS (Lightweight components load instantly) ---
import Footer from './components/Footer';
import SectorSummaryTable from './components/SectorSummaryTable';
import ShareableCard from './components/ShareableCard';
import SupportModal from './components/SupportModal';

// --- DATA IMPORTS ---
// (If these JSON files are over 1MB, consider fetching them instead. For now, this is okay)
import rawData from './data/dashboard_data.json';
import cobData from './data/cob_annual_2025.json';
import insightsData from './data/cob_insights_2025.json';

// --- LAZY IMPORTS (Heavy components load in background) ---
// Note: We use a promise trick for MinistryList/CountyCheck because they are named exports
const TrendChart = lazy(() => import('./components/TrendChart'));
const RevenueChart = lazy(() => import('./components/RevenueChart'));
const TaxPerformanceChart = lazy(() => import('./components/TaxPerformanceChart'));
const TaxAllocationCard = lazy(() => import('./components/TaxAllocationCard'));
const CountyPerformance = lazy(() => import('./components/CountyPerformance'));
const TokenBreakdown = lazy(() => import('./components/TokenBreakdown'));

const MinistryList = lazy(() => import('./components/Lists').then(module => ({ default: module.MinistryList })));
const CountyCheck = lazy(() => import('./components/Lists').then(module => ({ default: module.CountyCheck })));

// --- LOADING SKELETON (Prevents Layout Shift) ---
const ChartSkeleton = () => (
  <div className="w-full h-[300px] bg-slate-100 animate-pulse rounded-xl flex items-center justify-center">
    <span className="text-slate-300 font-bold text-sm">Loading Data...</span>
  </div>
);

// --- SMALL COMPONENT: MOM STAT CARD ---
const StatCard = ({ label, value, prevValue, type = "currency" }) => {
  const diff = value - prevValue;
  const percent = prevValue !== 0 ? (diff / prevValue) * 100 : 0;
  const isUp = diff > 0;

  // Color Logic: Revenue Up = Green, Spending Up = Red
  let colorClass = 'text-gray-500';
  if (type === 'revenue') colorClass = isUp ? 'text-emerald-600' : 'text-red-600';
  if (type === 'spending') colorClass = isUp ? 'text-red-600' : 'text-emerald-600';

  const format = (n) => {
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    return n.toLocaleString();
  };

  return (
    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex-1 min-w-[140px]">
      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</p>
      <div className="flex items-end gap-2">
        <span className="text-xl font-black text-slate-800">{format(value)}</span>
        {prevValue > 0 && (
          <div className={`flex items-center text-xs font-bold mb-1 ${colorClass}`}>
            {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(percent).toFixed(1)}%
          </div>
        )}
      </div>
      {prevValue > 0 && (
        <p className="text-[10px] text-gray-400 mt-1">
          vs {format(prevValue)} last month
        </p>
      )}
    </div>
  );
};

function App() {
  // --- STATE ---
  const [spendingData] = useState(rawData.spending_data || []);
  const [revenueData] = useState(rawData.revenue_data || []);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [activeTab, setActiveTab] = useState('national'); // 'national' | 'counties' | 'citizen'
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- INITIAL LOAD ---
  useEffect(() => {
    if (spendingData && spendingData.length > 0) {
      const uniqueMonths = [...new Set(spendingData.map(item => item.date))].sort();
      if (uniqueMonths.length > 0) {
        setSelectedMonth(uniqueMonths[uniqueMonths.length - 1]);
      }
    }
    setLoading(false);
  }, [spendingData]);

  // --- HELPERS ---
  const availableMonths = useMemo(() => {
    if (!spendingData) return [];
    return [...new Set(spendingData.map(item => item.date))].sort();
  }, [spendingData]);

  const sectors = useMemo(() => {
    if (!spendingData) return ['All'];
    return ['All', ...[...new Set(spendingData.map(i => i.sector))].filter(Boolean).sort()];
  }, [spendingData]);

  const monthLabel = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr + 'T00:00:00Z').toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  };

  // --- ANALYTICS ENGINE (MoM Calculations) ---
  const analytics = useMemo(() => {
    if (!selectedMonth) return null;

    const getMonthlyStats = (targetDate) => {
      // Spending
      const monthRows = spendingData.filter(item => item.date === targetDate);
      const totalSpend = monthRows.reduce((acc, r) => acc + (r.monthly_spend || 0), 0);

      // Revenue (Delta Logic)
      const sortedRev = [...revenueData].sort((a, b) => new Date(a.date) - new Date(b.date));
      const idx = sortedRev.findIndex(r => r.date === targetDate);
      let monthlyRev = 0;
      if (idx >= 0) {
        const curr = (sortedRev[idx].tax_collected || 0) + (sortedRev[idx].non_tax_collected || 0);
        const prev = idx > 0 ? (sortedRev[idx - 1].tax_collected || 0) + (sortedRev[idx - 1].non_tax_collected || 0) : 0;
        monthlyRev = idx === 0 ? curr : (curr - prev);
      }
      return { spend: totalSpend, revenue: monthlyRev > 0 ? monthlyRev : 0 };
    };

    const current = getMonthlyStats(selectedMonth);
    const monthIndex = availableMonths.indexOf(selectedMonth);
    const prevDate = monthIndex > 0 ? availableMonths[monthIndex - 1] : null;
    const previous = prevDate ? getMonthlyStats(prevDate) : { spend: 0, revenue: 0 };

    return { current, previous };
  }, [spendingData, revenueData, selectedMonth, availableMonths]);

  // --- TRUTH ENGINE (Main Stats) ---
  const stats = useMemo(() => {
    if (!analytics) return null;
    const { current } = analytics;

    const currentRows = spendingData.filter(item => item.date === selectedMonth);
    const sumSpend = (fn) => currentRows.filter(fn).reduce((acc, r) => acc + (r.monthly_spend || 0), 0);

    const debtSpend = sumSpend(r => r.type === 'Debt_Service_Payment');
    const recurrentSpend = sumSpend(r => r.type === 'Recurrent');
    const devSpend = sumSpend(r => r.type === 'Development');
    const countySpend = sumSpend(r => r.type === 'County');
    const revenueBase = current.revenue > 0 ? current.revenue : 1;

    return {
      totalRevenue: revenueBase,
      per100: {
        debt: (debtSpend / revenueBase) * 100,
        recurrent: (recurrentSpend / revenueBase) * 100,
        dev: (devSpend / revenueBase) * 100,
        county: (countySpend / revenueBase) * 100,
      },
      totalSpentAbsolute: current.spend
    };
  }, [spendingData, analytics, selectedMonth]);

  // --- SECTOR & LIST DATA ---
  const sectorSummaryData = useMemo(() => {
    if (!selectedMonth) return [];
    const currentRows = spendingData.filter(item => item.date === selectedMonth);
    const groups = {};
    currentRows.forEach(row => {
      if (!groups[row.sector]) groups[row.sector] = { total: 0, budget: 0 };
      groups[row.sector].total += row.cumulative_spend || 0;
      groups[row.sector].budget += row.budget || 0;
    });
    return Object.keys(groups).map(sector => ({
      sector,
      total_spending: groups[sector].total,
      absorption_rate: groups[sector].budget > 0 ? (groups[sector].total / groups[sector].budget) * 100 : 0
    }));
  }, [spendingData, selectedMonth]);

  const listData = useMemo(() => {
    if (!spendingData || !selectedMonth) return [];
    let data = spendingData.filter(item => item.date === selectedMonth);
    if (selectedSector !== 'All') data = data.filter(item => item.sector === selectedSector);
    return data;
  }, [spendingData, selectedMonth, selectedSector]);

  if (loading) return <div className="flex h-screen items-center justify-center text-slate-500 font-bold">Loading Fiscal Data...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col overflow-x-hidden">

      {/* --- HEADER & NAVIGATION --- */}
      <nav className="bg-slate-900 text-white sticky top-0 z-[50] shadow-xl">
        <div className="max-w-6xl mx-auto px-4 pt-4 pb-2">
          {/* Top Row */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight">🇰🇪 Pesa Yangu</h1>
              <p className="text-[10px] text-slate-400 font-medium">Making Data Accessible</p>
            </div>
            {/* Global Month Filter */}
            <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-lg border border-slate-700">
              <Calendar size={14} className="text-blue-400" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-white text-xs font-bold outline-none cursor-pointer"
              >
                {availableMonths.map(d => <option key={d} value={d} className="bg-slate-800">{monthLabel(d)}</option>)}
              </select>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-4 overflow-x-auto no-scrollbar">
            <button onClick={() => setActiveTab('national')} className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'national' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
              <LayoutDashboard size={16} /> National Status
            </button>
            <button onClick={() => setActiveTab('counties')} className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'counties' ? 'border-emerald-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
              <Map size={16} /> County Watch
            </button>
            <button onClick={() => setActiveTab('citizen')} className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'citizen' ? 'border-yellow-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
              <Wallet size={16} /> Wanjiku's Wallet
            </button>
          </div>
        </div>
      </nav>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 w-full flex-grow">

        {/* --- VIEW 1: NATIONAL STATUS --- */}
        {activeTab === 'national' && (
          <div className="animate-in fade-in duration-500 space-y-6">

            {/* MoM Analytics Bar (Loads Instantly) */}
            {analytics && (
              <div className="flex flex-wrap gap-3 mb-4">
                <StatCard label="Revenue Collected" value={analytics.current.revenue} prevValue={analytics.previous.revenue} type="revenue" />
                <StatCard label="Total Spent" value={analytics.current.spend} prevValue={analytics.previous.spend} type="spending" />
                <div className="bg-slate-900 p-3 rounded-xl shadow-sm flex-1 min-w-[140px] text-white">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Net Balance</p>
                  <div className="flex items-end gap-2">
                    <span className={`text-xl font-black ${analytics.current.revenue - analytics.current.spend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {((analytics.current.revenue - analytics.current.spend) / 1e9).toFixed(1)}B
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {analytics.current.revenue - analytics.current.spend >= 0 ? 'Surplus' : 'Deficit'} (This Month)
                  </p>
                </div>
              </div>
            )}

            {/* Row 1: The Big Picture (Wrapped in Suspense) */}
            <section className="grid md:grid-cols-2 gap-6">
              <ShareableCard title="The Spending Race" subtitle="Debt vs Development (Cumulative)">
                <Suspense fallback={<ChartSkeleton />}>
                  <TrendChart timelineData={spendingData} isWrapped={true} />
                </Suspense>
              </ShareableCard>
              <ShareableCard title="Money In vs. Money Out" subtitle={`Snapshot: ${monthLabel(selectedMonth)}`}>
                <Suspense fallback={<ChartSkeleton />}>
                  <RevenueChart timelineData={spendingData} isWrapped={true} />
                </Suspense>
              </ShareableCard>
            </section>

            {/* Row 2: Performance (Wrapped in Suspense) */}
            <section className="grid md:grid-cols-2 gap-6">
              <ShareableCard title="KRA Performance" subtitle="Target vs Actual">
                <Suspense fallback={<ChartSkeleton />}>
                  <TaxPerformanceChart data={revenueData} />
                </Suspense>
              </ShareableCard>
              <ShareableCard title="Where Taxes Went" subtitle="Allocation of Revenue">
                <Suspense fallback={<ChartSkeleton />}>
                  <TaxAllocationCard stats={stats} isWrapped={true} />
                </Suspense>
              </ShareableCard>
            </section>

            {/* Row 3: Sectors */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 h-full">
                  <div className="flex items-center gap-2 mb-4 border-b pb-2">
                    <TableIcon size={18} className="text-slate-600" />
                    <h3 className="font-bold text-slate-800">Sector Leaderboard</h3>
                  </div>
                  <SectorSummaryTable data={sectorSummaryData} />
                </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-sm mb-2 flex gap-2 text-slate-600"><Filter size={16} /> Filter Lists by Sector</h3>
                  <div className="flex flex-wrap gap-2 max-h-[100px] overflow-y-auto custom-scrollbar">
                    {sectors.map(s => (
                      <button key={s} onClick={() => setSelectedSector(s)} className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold transition ${selectedSector === s ? 'bg-slate-900 text-white' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 md:h-[500px]">
                  <Suspense fallback={<div className="h-full bg-slate-50 animate-pulse rounded-lg" />}>
                    <MinistryList data={listData} selectedMonth={selectedMonth} />
                  </Suspense>
                  <Suspense fallback={<div className="h-full bg-slate-50 animate-pulse rounded-lg" />}>
                    <CountyCheck data={listData} selectedMonth={selectedMonth} />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 2: COUNTY WATCH --- */}
        {activeTab === 'counties' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-emerald-900 text-white p-6 rounded-2xl mb-6 shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-2xl font-black mb-2">Devolved Government Watch</h2>
                <p className="text-emerald-200 max-w-lg text-sm">
                  Tracking the 47 Counties. We monitor Wage Bills, Development Spending, and Foreign Travel to ensure your local taxes work for you.
                </p>
              </div>
              <Map className="absolute right-[-20px] bottom-[-40px] text-emerald-800 opacity-50" size={180} />
            </div>
            <Suspense fallback={<div className="h-[500px] bg-slate-100 animate-pulse rounded-xl" />}>
              <CountyPerformance annualData={cobData} insightsData={insightsData} />
            </Suspense>
          </div>
        )}

        {/* --- VIEW 3: WANJIKU'S WALLET --- */}
        {activeTab === 'citizen' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
            <div className="bg-yellow-500 text-slate-900 p-6 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-2xl font-black mb-2">Wanjiku's Wallet</h2>
                <p className="text-slate-800 font-medium max-w-lg text-sm">
                  The economy hits home here. Understand your Token receipts, Fuel prices (Coming Soon), and why the Cost of Living changes every month.
                </p>
              </div>
              <Wallet className="absolute right-[-20px] bottom-[-40px] text-yellow-600 opacity-30" size={180} />
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-start">
              <Suspense fallback={<ChartSkeleton />}>
                <TokenBreakdown />
              </Suspense>

              <div className="bg-white p-6 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center h-[300px]">
                <p className="text-gray-400 font-bold mb-2">Fuel Price Decoder</p>
                <p className="text-xs text-gray-400 max-w-xs">Coming soon when EPRA releases the next cycle data.</p>
              </div>
            </div>
          </div>
        )}

      </main>

      <Footer onOpenSupport={() => setIsSupportOpen(true)} />
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </div>
  );
}

export default App;