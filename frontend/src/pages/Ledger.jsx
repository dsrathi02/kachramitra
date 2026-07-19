import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  Scale, 
  Wind, 
  IndianRupee, 
  Calendar, 
  Trash2, 
  Inbox, 
  Loader, 
  AlertCircle,
  RefreshCcw
} from 'lucide-react';

const Ledger = () => {
  const { user } = useAuth();
  
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchLedger();
    }
  }, [user]);

  const fetchLedger = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`http://127.0.0.1:8000/ledger?picker_id=${user.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch ledger history.');
      }
      const data = await response.json();
      
      // Ensure the returned data is an array
      if (Array.isArray(data)) {
        setLedgerEntries(data);
      } else {
        setLedgerEntries([]);
        console.error('Ledger endpoint did not return an array:', data);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while loading transactions.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to format weight, handling either weight_kg or weight
  const getWeight = (item) => {
    const w = item.weight_kg !== undefined ? item.weight_kg : item.weight;
    return parseFloat(w || 0);
  };

  // Helper to format CO2 saved, handling either co2_saved_kg or co2_saved
  const getCO2 = (item) => {
    const c = item.co2_saved_kg !== undefined ? item.co2_saved_kg : item.co2_saved;
    return parseFloat(c || 0);
  };

  // Calculate Metrics
  const totalEarnings = ledgerEntries.reduce((sum, item) => sum + parseFloat(item.earnings || 0), 0);
  const totalWeight = ledgerEntries.reduce((sum, item) => sum + getWeight(item), 0);
  const totalCO2 = ledgerEntries.reduce((sum, item) => sum + getCO2(item), 0);

  // Group by Month for the Recharts Bar Chart
  const getMonthName = (dateString) => {
    if (!dateString) return 'Other';
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return 'Other';
      return d.toLocaleString('en-US', { month: 'short' }); // e.g. "Jan", "Jul"
    } catch {
      return 'Other';
    }
  };

  const processChartData = () => {
    const monthlyMap = {};
    
    // Initialize standard months to show on chart even if empty
    const monthsOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    ledgerEntries.forEach(item => {
      const dateVal = item.created_at || item.date || new Date().toISOString();
      const month = getMonthName(dateVal);
      const earn = parseFloat(item.earnings || 0);
      monthlyMap[month] = (monthlyMap[month] || 0) + earn;
    });

    // Build ordered list
    const chartData = monthsOrder
      .map(m => ({
        name: m,
        Earnings: monthlyMap[m] ? parseFloat(monthlyMap[m].toFixed(2)) : 0
      }));

    // Filter out trailing/leading empty months to keep it neat, or just return all
    // Let's return all months where there's been activity this year, or at least show standard 12
    // If no entries at all, we show the 12 months with 0.
    return chartData;
  };

  const chartData = processChartData();

  // Custom chart tooltip styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white p-3 rounded-xl border border-slate-700 shadow-lg text-xs">
          <p className="font-bold mb-1">{label}</p>
          <p className="font-semibold text-eco-400">
            Earnings: ₹{payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
        <Loader className="w-10 h-10 text-eco-600 animate-spin" />
        <p className="text-sm font-semibold">Loading ledger logs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 font-sans">
            Transaction Ledger
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Review your past recycling transactions and monthly impact.
          </p>
        </div>
        <button
          onClick={fetchLedger}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors shadow-sm cursor-pointer"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Refresh Ledger
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
          <div>
            <p className="font-semibold">Failed to load ledger</p>
            <p className="text-rose-600">{error}</p>
          </div>
        </div>
      )}

      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Earnings Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Income</span>
            <span className="text-2xl font-black text-slate-800 font-sans mt-0.5">₹{totalEarnings.toFixed(2)}</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-2xl">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Waste Recycled Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Waste Collected</span>
            <span className="text-2xl font-black text-slate-800 font-sans mt-0.5">{totalWeight.toFixed(2)} <span className="text-xs font-semibold text-slate-400">KG</span></span>
          </div>
          <div className="p-3 bg-eco-50 text-eco-600 border border-eco-100 rounded-2xl">
            <Scale className="w-6 h-6" />
          </div>
        </div>

        {/* Carbon Offset Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CO₂ Saved</span>
            <span className="text-2xl font-black text-emerald-700 font-sans mt-0.5">{totalCO2.toFixed(2)} <span className="text-xs font-semibold text-emerald-400">KG</span></span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl">
            <Wind className="w-6 h-6" />
          </div>
        </div>

      </div>

      {ledgerEntries.length === 0 ? (
        // Empty State
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-12 text-center flex flex-col items-center justify-center">
          <div className="p-4 bg-slate-50 text-slate-400 border border-slate-100 rounded-2xl mb-4">
            <Inbox className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="font-extrabold text-slate-700 text-lg">No entries recorded yet</h3>
          <p className="text-slate-400 text-xs mt-1.5 max-w-sm">
            Recycle materials and confirm transactions in the Home tab to build your ledger reports.
          </p>
        </div>
      ) : (
        // Data layout: Chart + Table
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart Panel */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 shadow-soft p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-eco-50 rounded-xl">
                <TrendingUp className="w-4.5 h-4.5 text-eco-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Monthly Earnings Trend</h3>
            </div>
            
            {/* Recharts BarChart container */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar 
                    dataKey="Earnings" 
                    fill="#16a34a" 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transactions List */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 shadow-soft p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Calendar className="w-4.5 h-4.5 text-indigo-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Recent Transactions</h3>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {ledgerEntries.slice().reverse().map((entry, index) => (
                <div 
                  key={entry.id || index} 
                  className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-200 transition-all duration-150 flex justify-between items-center"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 capitalize">
                      {entry.material}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-800 mt-0.5">
                      {getWeight(entry).toFixed(2)} kg
                    </h4>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {entry.created_at || entry.date
                        ? new Date(entry.created_at || entry.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })
                        : 'Recycling Sale'}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-black text-emerald-600 text-sm">
                      +₹{parseFloat(entry.earnings || 0).toFixed(2)}
                    </span>
                    <span className="text-[9px] font-bold text-emerald-700/80 bg-emerald-50 border border-emerald-100 rounded-full px-1.5 py-0.5 block mt-1">
                      -{getCO2(entry).toFixed(2)}kg CO₂
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default Ledger;
