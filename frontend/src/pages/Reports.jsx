import React, { useState } from 'react';
import { reportApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { FileText, Download, FileSpreadsheet, BarChart3, CheckCircle2, Layers } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function Reports() {
  const { addToast } = useNotification();
  const [selectedReport, setSelectedReport] = useState('product');
  const [loading, setLoading] = useState(false);

  const reportTypes = [
    { id: 'product', title: 'Product Catalog Report', desc: 'Summary of all products, categories, owners, and active statuses.' },
    { id: 'revision', title: 'Product Revision Report', desc: 'Detailed document version release history across all products.' },
    { id: 'document', title: 'Document Inventory Report', desc: 'Complete list of engineering files, file types, and current versions.' },
    { id: 'bom', title: 'BOM Costing & Sourcing Report', desc: 'Component quantities, supplier allocations, unit costs, and extended costs.' },
    { id: 'ecr', title: 'Engineering Change Summary Report', desc: 'Engineering change request log, priority levels, and manager review statuses.' },
    { id: 'user_activity', title: 'User Audit Trail Report', desc: 'System activity logs, authentication events, and user operations.' },
  ];

  const generateReport = async (exportType) => {
    setLoading(true);
    try {
      const res = await reportApi.getReportData(selectedReport);
      const data = res.data;

      if (!data || data.length === 0) {
        addToast('No data available for the selected report.', 'warning');
        return;
      }

      const reportInfo = reportTypes.find(r => r.id === selectedReport);

      if (exportType === 'excel') {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
        XLSX.writeFile(workbook, `MiniPLM_${selectedReport.toUpperCase()}_Report.xlsx`);
        addToast(`${reportInfo.title} exported to Excel successfully!`, 'success');
      } else if (exportType === 'pdf') {
        const doc = new jsPDF();
        
        // PDF Header
        doc.setFontSize(18);
        doc.setTextColor(2, 132, 199); // Sky blue
        doc.text('MiniPLM - Product Lifecycle Management', 14, 20);
        
        doc.setFontSize(12);
        doc.setTextColor(51, 65, 85);
        doc.text(reportInfo.title, 14, 28);
        
        doc.setFontSize(9);
        doc.setTextColor(148, 163, 184);
        doc.text(`Generated on: ${new Date().toLocaleString()} | Total Records: ${data.length}`, 14, 34);

        // AutoTable headers & rows mapping
        const keys = Object.keys(data[0] || {});
        const tableHeaders = keys.map(k => k.replace(/_/g, ' ').toUpperCase());
        const tableRows = data.map(row => keys.map(k => String(row[k] || '')));

        doc.autoTable({
          startY: 40,
          head: [tableHeaders],
          body: tableRows,
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42], textColor: [248, 250, 252], fontSize: 8 },
          bodyStyles: { fontSize: 7, textColor: [51, 65, 85] },
          margin: { top: 40 }
        });

        doc.save(`MiniPLM_${selectedReport.toUpperCase()}_Report.pdf`);
        addToast(`${reportInfo.title} exported to PDF successfully!`, 'success');
      }
    } catch (err) {
      console.error('Generate report error:', err);
      addToast('Failed to generate report file: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Reports & Export Engine (Module 10)</h2>
          <p className="text-xs text-slate-400">Generate and download official PDF and Excel (XLSX) reports across all PLM modules.</p>
        </div>
      </div>

      {/* Report Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((r) => {
          const isSelected = selectedReport === r.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedReport(r.id)}
              className={`p-5 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-sky-950/30 border-sky-500 shadow-xl shadow-sky-500/10'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <BarChart3 className={`w-5 h-5 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                {isSelected && <CheckCircle2 className="w-5 h-5 text-sky-400" />}
              </div>
              <h3 className="font-bold text-sm text-slate-100 mt-3">{r.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{r.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Action Download Buttons Card */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-100">Export Selected Report</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Generating: <strong className="text-sky-400">{reportTypes.find(r => r.id === selectedReport)?.title}</strong>
          </p>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button
            disabled={loading}
            onClick={() => generateReport('excel')}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Excel (.xlsx)
          </button>

          <button
            disabled={loading}
            onClick={() => generateReport('pdf')}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-sky-600/20 transition disabled:opacity-50"
          >
            <FileText className="w-4 h-4" /> Download PDF (.pdf)
          </button>
        </div>
      </div>
    </div>
  );
}
