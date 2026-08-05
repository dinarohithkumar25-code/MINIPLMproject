import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ currentTab, subTitle }) {
  const titles = {
    dashboard: 'Dashboard',
    products: 'Product Management',
    documents: 'Document Management & Version Control',
    bom: 'Bill of Materials (BOM)',
    ecr: 'Engineering Change Requests (ECR)',
    reports: 'Reports & Export Engine',
    logs: 'System Activity Logs',
    users: 'User Account Management',
    profile: 'User Profile & Settings'
  };

  return (
    <nav className="flex items-center text-xs text-slate-400 mb-6 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
      <Home className="w-3.5 h-3.5 text-slate-400 mr-2" />
      <span>MiniPLM</span>
      <ChevronRight className="w-3 h-3 mx-2 text-slate-600" />
      <span className="font-semibold text-slate-200">{titles[currentTab] || currentTab}</span>
      {subTitle && (
        <>
          <ChevronRight className="w-3 h-3 mx-2 text-slate-600" />
          <span className="text-sky-400 font-medium">{subTitle}</span>
        </>
      )}
    </nav>
  );
}
