import React, { useEffect, useState } from 'react';
import { documentApi } from '../services/api';
import Modal from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  ArrowLeft, 
  FileText, 
  Upload, 
  History, 
  Download, 
  RotateCcw, 
  Eye, 
  Layers,
  CheckCircle,
  FileCheck
} from 'lucide-react';

export default function DocumentDetail({ documentId, onBack }) {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Replacement modal state
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);
  const [replaceFile, setReplaceFile] = useState(null);
  const [changeDesc, setChangeDesc] = useState('');

  // Version Comparison modal state
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedVersions, setSelectedVersions] = useState([]);

  const fetchDetail = () => {
    setLoading(true);
    documentApi.getDocumentById(documentId)
      .then(res => setData(res))
      .catch(err => console.error('Document detail load error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetail();
  }, [documentId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Document Version History...</div>;
  }

  if (!data || !data.document) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>Document not found.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg">Back to Documents</button>
      </div>
    );
  }

  const { document: doc, versions } = data;

  const handleReplaceVersion = async (e) => {
    e.preventDefault();
    if (!replaceFile) {
      addToast('Please select a replacement engineering file', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', replaceFile);
    formData.append('change_description', changeDesc);

    try {
      const res = await documentApi.replaceVersion(doc.id, formData);
      addToast(`Document updated to Version ${res.document.current_version}`, 'success');
      setIsReplaceModalOpen(false);
      setReplaceFile(null);
      setChangeDesc('');
      fetchDetail();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRestoreVersion = async (v) => {
    if (!window.confirm(`Are you sure you want to restore Version ${v.version_number} as the new latest revision?`)) return;
    try {
      await documentApi.restoreVersion(doc.id, v.id);
      addToast(`Restored content from Version ${v.version_number}`, 'success');
      fetchDetail();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const canEdit = ['Admin', 'Engineer'].includes(user?.role_name);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" /> Back to Document Vault
        </button>
        {canEdit && (
          <button
            onClick={() => setIsReplaceModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-sky-600/25 transition"
          >
            <Upload className="w-4 h-4" /> Replace with New Version
          </button>
        )}
      </div>

      {/* Main Document Info Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-sky-400 font-mono tracking-wider">{doc.id}</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold rounded">
                Latest V{doc.current_version}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 mt-1">{doc.name}</h1>
            <p className="text-sm text-slate-400 mt-2">{doc.description || 'No description provided.'}</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={documentApi.downloadUrl(doc.id)}
              download
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-emerald-600/20 transition"
            >
              <Download className="w-4 h-4" /> Download Latest
            </a>
          </div>
        </div>

        {/* Property Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 text-xs">
          <div>
            <p className="text-slate-500 uppercase font-semibold">Associated Product</p>
            <p className="font-semibold text-slate-200 mt-1 text-sm">{doc.product_name} ({doc.product_id})</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">File Type</p>
            <p className="font-mono font-bold text-sky-400 mt-1 text-sm">{doc.file_type}</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">Originally Uploaded By</p>
            <p className="font-semibold text-slate-300 mt-1">{doc.uploader_name}</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">Created Date</p>
            <p className="font-semibold text-slate-300 mt-1">{new Date(doc.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Revision History List (Module 5) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <History className="w-5 h-5 text-sky-400" /> Complete Automated Revision History
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{versions.length} Total Versions Logged</span>
        </div>

        <div className="space-y-4">
          {versions.map((v, index) => {
            const isCurrent = v.version_number === doc.current_version;
            return (
              <div 
                key={v.id} 
                className={`p-4 rounded-xl border transition ${
                  isCurrent 
                    ? 'bg-sky-950/20 border-sky-500/40 shadow-lg shadow-sky-500/5' 
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-extrabold text-sky-400">Version {v.version_number}</span>
                      {isCurrent ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Active Latest Version
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 font-medium">Archived Revision</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-2 font-medium">{v.change_description || 'No change notes provided.'}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Uploaded by <span className="text-slate-400 font-semibold">{v.uploader_name}</span> on {new Date(v.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={documentApi.downloadUrl(doc.id, v.id)}
                      download
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download V{v.version_number}
                    </a>
                    {!isCurrent && canEdit && (
                      <button
                        onClick={() => handleRestoreVersion(v)}
                        className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 text-xs font-semibold rounded-lg transition flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Restore This Version
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Replace Document Version Modal */}
      <Modal
        isOpen={isReplaceModalOpen}
        onClose={() => setIsReplaceModalOpen(false)}
        title={`Upload Replacement File for ${doc.id}`}
      >
        <form onSubmit={handleReplaceVersion} className="space-y-4">
          <div className="p-3 bg-sky-950/30 border border-sky-500/30 text-sky-200 rounded-lg text-xs">
            <p className="font-semibold">Automatic Versioning Engine:</p>
            <p className="mt-1">Current version is <strong>V{doc.current_version}</strong>. Replacing this file will automatically register <strong>Version {(parseFloat(doc.current_version) + 1).toFixed(1)}</strong> while preserving all previous versions.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Select Replacement Engineering File *</label>
            <input
              type="file"
              required
              onChange={(e) => setReplaceFile(e.target.files[0])}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1">Supported: PDF, DOCX, XLSX, DWG, DXF, STEP, STL, PNG, JPG</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Change Description / Revision Notes *</label>
            <textarea
              rows={3}
              required
              value={changeDesc}
              onChange={(e) => setChangeDesc(e.target.value)}
              placeholder="Describe modifications made in this revision (e.g. Updated hole pitch tolerances to +/-0.05mm)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsReplaceModalOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-sky-600/20"
            >
              Confirm Replacement & Create V{(parseFloat(doc.current_version) + 1).toFixed(1)}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
