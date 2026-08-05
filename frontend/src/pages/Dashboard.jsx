import React, { useEffect, useState } from 'react';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { dashboardApi } from '../services/api';
import { 
  Package, 
  FileText, 
  Cpu, 
  GitPullRequest, 
  CheckCircle2, 
  Clock, 
  PlusCircle, 
  Upload, 
  FilePlus, 
  ExternalLink,
  Activity
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';

export default function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getMetrics()
      .then(res => setData(res))
      .catch(err => console.error('Dashboard load error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Dashboard Metrics...</div>;
  }

  const { kpis, recentDocuments, recentProducts, recentActivity, charts } = data || {};

  const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6'];

  return (
    <div className="space-y-6">
      {/* Executive Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Industrial Executive Overview</h2>
          <p className="text-xs text-slate-400">Real-time status of products, documents, BOMs, and engineering change requests.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onNavigate('products', { openNew: true })}
            className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-sky-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" /> New Product
          </button>
          <button 
            onClick={() => onNavigate('documents', { openNew: true })}
            className="flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-emerald-600/20 transition"
          >
            <Upload className="w-4 h-4" /> Upload Document
          </button>
          <button 
            onClick={() => onNavigate('ecr', { openNew: true })}
            className="flex items-center gap-2 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-amber-600/20 transition"
          >
            <FilePlus className="w-4 h-4" /> Submit ECR
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Products" value={kpis?.totalProducts || 0} icon={Package} color="sky" />
        <StatCard title="Active Products" value={kpis?.activeProducts || 0} icon={CheckCircle2} color="emerald" />
        <StatCard title="Total Docs" value={kpis?.totalDocuments || 0} icon={FileText} color="blue" />
        <StatCard title="Total BOMs" value={kpis?.totalBOMs || 0} icon={Cpu} color="purple" />
        <StatCard title="Pending ECRs" value={kpis?.pendingECRs || 0} icon={Clock} color="amber" />
        <StatCard title="Approved Changes" value={kpis?.approvedECRs || 0} icon={GitPullRequest} color="emerald" />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products by Category */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-sky-400" /> Products by Industry Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.productsByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ECR Status Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <GitPullRequest className="w-4 h-4 text-amber-400" /> Engineering Change Workflow Distribution
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.ecrByStatus || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {(charts?.ecrByStatus || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity & Recent Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recently Uploaded Documents */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" /> Recently Uploaded Docs
            </h3>
            <button onClick={() => onNavigate('documents')} className="text-xs text-sky-400 hover:underline">View All</button>
          </div>
          <div className="space-y-3 flex-1">
            {recentDocuments?.map(d => (
              <div key={d.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-200 truncate max-w-[180px]">{d.name}</p>
                  <p className="text-slate-500 mt-0.5">{d.product_name} • V{d.current_version}</p>
                </div>
                <span className="px-2 py-0.5 bg-slate-800 text-slate-300 font-mono rounded">{d.file_type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Updated Products */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Package className="w-4 h-4 text-sky-400" /> Recently Modified Products
            </h3>
            <button onClick={() => onNavigate('products')} className="text-xs text-sky-400 hover:underline">View All</button>
          </div>
          <div className="space-y-3 flex-1">
            {recentProducts?.map(p => (
              <div key={p.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-200">{p.id}: {p.name}</p>
                  <p className="text-slate-500 mt-0.5">Owner: {p.owner_name}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Audit Activity Trail Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" /> Recent User Activity
            </h3>
            <button onClick={() => onNavigate('logs')} className="text-xs text-sky-400 hover:underline">Audit Logs</button>
          </div>
          <div className="space-y-3 flex-1 max-h-80 overflow-y-auto">
            {recentActivity?.map(l => (
              <div key={l.id} className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sky-400">{l.user_name || 'System'}</span>
                  <span className="text-[10px] text-slate-500">{new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-slate-300 font-medium mt-1">{l.action}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{l.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
