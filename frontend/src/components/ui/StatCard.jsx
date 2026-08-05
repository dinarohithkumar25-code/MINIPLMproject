import React from 'react';

export default function StatCard({ title, value, icon: Icon, trend, color = 'sky', description }) {
  const colorMap = {
    sky: 'border-sky-500/30 text-sky-400 bg-sky-500/10',
    emerald: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    amber: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
    purple: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
    rose: 'border-rose-500/30 text-rose-400 bg-rose-500/10',
    blue: 'border-blue-500/30 text-blue-400 bg-blue-500/10'
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-3xl font-bold text-slate-100 mt-2 tracking-tight">{value}</h3>
          {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
        </div>
        <div className={`p-3.5 rounded-xl border ${colorMap[color] || colorMap.sky}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center text-xs font-medium text-slate-400">
          <span className="text-emerald-400 mr-1.0">↑ {trend}</span> vs last month
        </div>
      )}
    </div>
  );
}
