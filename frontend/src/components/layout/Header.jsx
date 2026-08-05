import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, User, LogOut, FileText, Package, Cpu, GitPullRequest, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { logApi } from '../../services/api';

export default function Header({ onSelectSearchResult, onNavigate }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotification();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults(null);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim().length > 1) {
      setIsSearching(true);
      try {
        const res = await logApi.globalSearch(query);
        setSearchResults(res);
      } catch (err) {
        console.error('Global search error:', err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults(null);
    }
  };

  const handleResultClick = (item, type) => {
    setSearchResults(null);
    setSearchQuery('');
    if (onSelectSearchResult) {
      onSelectSearchResult(item, type);
    }
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Global Search Bar */}
      <div className="relative w-full max-w-md" ref={searchRef}>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Global Search (Products, Docs, BOM, ECR, Users)..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
          />
        </div>

        {/* Global Search Dropdown Results */}
        {searchResults && (
          <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 max-h-[80vh] overflow-y-auto">
            {Object.keys(searchResults).every(k => searchResults[k].length === 0) ? (
              <div className="p-4 text-center text-sm text-slate-400">No matching records found</div>
            ) : (
              <div className="p-2 space-y-3">
                {searchResults.products?.length > 0 && (
                  <div>
                    <p className="px-3 py-1 text-xs font-semibold text-sky-400 uppercase tracking-wider">Products</p>
                    {searchResults.products.map(p => (
                      <div key={p.id} onClick={() => handleResultClick(p, 'product')} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-lg cursor-pointer transition">
                        <Package className="w-4 h-4 text-sky-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-200">{p.id}: {p.name}</p>
                          <p className="text-xs text-slate-500">{p.category} • {p.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.documents?.length > 0 && (
                  <div>
                    <p className="px-3 py-1 text-xs font-semibold text-emerald-400 uppercase tracking-wider">Documents</p>
                    {searchResults.documents.map(d => (
                      <div key={d.id} onClick={() => handleResultClick(d, 'document')} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-lg cursor-pointer transition">
                        <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-200">{d.id}: {d.name}</p>
                          <p className="text-xs text-slate-500">{d.file_type} • V{d.current_version}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.bom?.length > 0 && (
                  <div>
                    <p className="px-3 py-1 text-xs font-semibold text-purple-400 uppercase tracking-wider">BOM Items</p>
                    {searchResults.bom.map(b => (
                      <div key={b.part_number} onClick={() => handleResultClick(b, 'bom')} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-lg cursor-pointer transition">
                        <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-200">{b.part_number}: {b.part_name}</p>
                          <p className="text-xs text-slate-500">Supplier: {b.supplier}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.ecrs?.length > 0 && (
                  <div>
                    <p className="px-3 py-1 text-xs font-semibold text-amber-400 uppercase tracking-wider">Engineering Changes</p>
                    {searchResults.ecrs.map(e => (
                      <div key={e.id} onClick={() => handleResultClick(e, 'ecr')} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-lg cursor-pointer transition">
                        <GitPullRequest className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-200">{e.id}: {e.title}</p>
                          <p className="text-xs text-slate-500">Status: {e.status} • Priority: {e.priority}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 relative transition"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse"></span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-200">Notifications ({unreadCount} unread)</span>
                {unreadCount > 0 && (
                  <button onClick={() => markAsRead('all')} className="text-xs text-sky-400 hover:underline">Mark all read</button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">No notifications</div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className={`p-3 text-xs ${n.is_read ? 'opacity-60' : 'bg-slate-850'}`}>
                      <p className="font-semibold text-slate-200">{n.title}</p>
                      <p className="text-slate-400 mt-1">{n.message}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <div className="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center font-bold text-sm text-white">
              {user?.first_name ? user.first_name[0] : 'U'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-medium text-slate-200 leading-tight">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-sky-400 font-semibold">{user?.role_name}</p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-800">
                <p className="text-xs text-slate-400">{user?.email}</p>
                <p className="text-xs font-semibold text-slate-300 mt-0.5">{user?.department}</p>
              </div>
              <button
                onClick={() => { setShowUserMenu(false); onNavigate('profile'); }}
                className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <User className="w-4 h-4" /> My Profile
              </button>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-slate-800 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
