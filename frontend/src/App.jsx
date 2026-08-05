import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import Breadcrumbs from './components/layout/Breadcrumbs';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Documents from './pages/Documents';
import BOM from './pages/BOM';
import EngineeringChanges from './pages/EngineeringChanges';
import Reports from './pages/Reports';
import ActivityLogs from './pages/ActivityLogs';
import Users from './pages/Users';
import Profile from './pages/Profile';

function MainApp() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [tabOptions, setTabOptions] = useState({});

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 font-medium">
        Initializing MiniPLM Enterprise Suite...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const navigateTo = (tabId, options = {}) => {
    setCurrentTab(tabId);
    setTabOptions(options);
  };

  const handleSearchResultClick = (item, type) => {
    switch (type) {
      case 'product':
        navigateTo('products');
        break;
      case 'document':
        navigateTo('documents');
        break;
      case 'bom':
        navigateTo('bom');
        break;
      case 'ecr':
        navigateTo('ecr');
        break;
      case 'user':
        navigateTo('users');
        break;
      default:
        break;
    }
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard onNavigate={navigateTo} />;
      case 'products':
        return <Products initialOpenNew={tabOptions.openNew} />;
      case 'documents':
        return <Documents initialOpenNew={tabOptions.openNew} />;
      case 'bom':
        return <BOM initialOpenNew={tabOptions.openNew} />;
      case 'ecr':
        return <EngineeringChanges initialOpenNew={tabOptions.openNew} />;
      case 'reports':
        return <Reports />;
      case 'logs':
        return <ActivityLogs />;
      case 'users':
        return <Users />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Navigation Sidebar (Module 12) */}
      <Sidebar currentTab={currentTab} onNavigate={navigateTo} />

      {/* Main Right Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onSelectSearchResult={handleSearchResultClick} onNavigate={navigateTo} />
        
        <main className="flex-1 p-6 overflow-y-auto">
          <Breadcrumbs currentTab={currentTab} />
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainApp />
      </NotificationProvider>
    </AuthProvider>
  );
}
