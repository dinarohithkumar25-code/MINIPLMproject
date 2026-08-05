import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Cpu, 
  GitPullRequest, 
  BarChart3, 
  History, 
  Users as UsersIcon, 
  User, 
  LogOut,
  Boxes
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ currentTab, onNavigate }) {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'products', label: 'Products', icon: Package, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'documents', label: 'Documents', icon: FileText, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'bom', label: 'Bill of Materials', icon: Cpu, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'ecr', label: 'Engineering Changes', icon: GitPullRequest, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
    { id: 'logs', label: 'Activity Logs', icon: History, roles: ['Admin', 'Manager'] },
    { id: 'users', label: 'User Management', icon: UsersIcon, roles: ['Admin'] },
    { id: 'profile', label: 'Profile', icon: User, roles: ['Admin', 'Engineer', 'Manager', 'Viewer'] },
  ];

  const userRole = user?.role_name || 'Viewer';

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800 bg-slate-950/40">
        <div className="p-2 bg-sky-600 rounded-lg shadow-md shadow-sky-600/30">
          <Boxes className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-100 tracking-tight leading-none">MiniPLM</h1>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">Enterprise PLM</p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Main Navigation</p>
        {menuItems.map((item) => {
          if (!item.roles.includes(userRole)) return null;
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive 
                  ? 'bg-sky-600/15 text-sky-400 border border-sky-500/30 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Role Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-semibold text-slate-300 truncate">{user?.username}</p>
            <p className="text-[10px] text-sky-400 font-bold uppercase tracking-wide">{userRole} Role</p>
          </div>
          <button 
            onClick={logout}
            title="Logout"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
