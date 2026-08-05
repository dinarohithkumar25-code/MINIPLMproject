import React, { useState, useEffect } from 'react';
import DataTable from '../components/ui/DataTable';
import { logApi } from '../services/api';
import { History, Search, Filter, ShieldAlert } from 'lucide-react';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState('');

  const modules = ['Authentication', 'Products', 'Documents', 'BOM', 'ECR', 'Users'];

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await logApi.getLogs({
        search,
        module: selectedModule
      });
      setLogs(res.logs);
    } catch (err) {
      console.error('Fetch activity logs error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search, selectedModule]);

  const columns = [
    {
      header: 'Log ID',
      key: 'id',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-500">#{row.id}</span>
    },
    {
      header: 'User',
      key: 'user_name',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-200">{row.user_name || 'System / Guest'}</p>
          {row.username && <p className="text-[10px] text-slate-500">@{row.username}</p>}
        </div>
      )
    },
    {
      header: 'Module',
      key: 'module',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-0.5 bg-slate-800 text-sky-400 font-mono text-xs rounded border border-slate-700">
          {row.module}
        </span>
      )
    },
    {
      header: 'Action Executed',
      key: 'action',
      sortable: true,
      render: (row) => <span className="font-bold text-slate-100">{row.action}</span>
    },
    {
      header: 'Audit Event Payload / Details',
      key: 'details',
      render: (row) => <span className="text-xs text-slate-300 font-mono truncate max-w-md block">{row.details}</span>
    },
    {
      header: 'IP Address',
      key: 'ip_address',
      render: (row) => <span className="font-mono text-xs text-slate-500">{row.ip_address}</span>
    },
    {
      header: 'Timestamp',
      key: 'timestamp',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{new Date(row.timestamp).toLocaleString()}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">System Activity Logs & Audit Trail (Module 8)</h2>
          <p className="text-xs text-slate-400">Complete immutable record of all user logins, CRUD operations, version releases, and ECR approvals.</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audit trail by user, action, or payload..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All System Modules</option>
            {modules.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <DataTable 
        columns={columns} 
        data={logs} 
        pageSize={15} 
        emptyMessage="No activity logs recorded matching criteria." 
      />
    </div>
  );
}
