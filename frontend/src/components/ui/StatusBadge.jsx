import React from 'react';

export default function StatusBadge({ status }) {
  const getStyle = (s) => {
    switch (s?.toLowerCase()) {
      case 'approved':
      case 'success':
      case 'low':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'in review':
      case 'under review':
      case 'pending':
      case 'medium':
      case 'info':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'high':
      case 'critical':
      case 'rejected':
      case 'error':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'draft':
      case 'closed':
      case 'obsolete':
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border inline-flex items-center gap-1.5 ${getStyle(status)}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {status || 'Unknown'}
    </span>
  );
}
