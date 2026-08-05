import React, { useState, useEffect } from 'react';
import DataTable from '../components/ui/DataTable';
import StatusBadge from '../components/ui/StatusBadge';
import { authApi } from '../services/api';
import { Users as UsersIcon, Shield, Mail, Building } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApi.getUsers()
      .then(res => setUsers(res.users))
      .catch(err => console.error('Fetch users error:', err))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      header: 'ID',
      key: 'id',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-500">#{row.id}</span>
    },
    {
      header: 'User Name',
      key: 'username',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-100">{row.first_name} {row.last_name}</p>
          <p className="text-xs text-sky-400">@{row.username}</p>
        </div>
      )
    },
    {
      header: 'Email Address',
      key: 'email',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-300">{row.email}</span>
    },
    {
      header: 'Assigned Role',
      key: 'role_name',
      sortable: true,
      render: (row) => (
        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${
          row.role_name === 'Admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' :
          row.role_name === 'Manager' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
          row.role_name === 'Engineer' ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' :
          'bg-slate-800 text-slate-400 border-slate-700'
        }`}>
          {row.role_name}
        </span>
      )
    },
    {
      header: 'Department',
      key: 'department',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.department || 'Engineering'}</span>
    },
    {
      header: 'Joined Date',
      key: 'created_at',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-500">{new Date(row.created_at).toLocaleDateString()}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">User Account Management (Module 1 Admin)</h2>
          <p className="text-xs text-slate-400">System user accounts, role-based authorization levels, and department assignments.</p>
        </div>
      </div>

      {/* Data Table */}
      <DataTable 
        columns={columns} 
        data={users} 
        pageSize={10} 
        emptyMessage="No system users found." 
      />
    </div>
  );
}
