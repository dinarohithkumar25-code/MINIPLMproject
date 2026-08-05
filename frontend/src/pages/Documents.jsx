import React, { useState, useEffect } from 'react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import DocumentDetail from './DocumentDetail';
import { documentApi, productApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Upload, Search, Filter, Eye, History, Trash2, Download, FileText } from 'lucide-react';

export default function Documents({ initialOpenNew }) {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [documents, setDocuments] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('');

  const [detailDocId, setDetailDocId] = useState(null);

  // Upload modal
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew || false);
  const [uploadFile, setUploadFile] = useState(null);
  const [formData, setFormData] = useState({
    product_id: '',
    name: '',
    description: ''
  });

  const fileTypes = ['PDF', 'STEP', 'DWG', 'DXF', 'STL', 'DOCX', 'XLSX', 'PNG', 'JPG'];

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await documentApi.getDocuments({
        search,
        product_id: selectedProductId,
        file_type: selectedFileType
      });
      setDocuments(res.documents);
    } catch (err) {
      console.error('Fetch documents error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    productApi.getProducts({ limit: 100 }).then(res => setProducts(res.products)).catch(console.error);
  }, [search, selectedProductId, selectedFileType]);

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      addToast('Please select a file to upload', 'error');
      return;
    }
    if (!formData.product_id) {
      addToast('Please select an associated product', 'error');
      return;
    }

    const payload = new FormData();
    payload.append('file', uploadFile);
    payload.append('product_id', formData.product_id);
    payload.append('name', formData.name);
    payload.append('description', formData.description);

    try {
      const res = await documentApi.uploadDocument(payload);
      addToast(`Document ${res.document.id} V1.0 uploaded successfully`, 'success');
      setIsModalOpen(false);
      setUploadFile(null);
      setFormData({ product_id: '', name: '', description: '' });
      fetchDocuments();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!window.confirm(`Are you sure you want to delete Document ${id}?`)) return;
    try {
      await documentApi.deleteDocument(id);
      addToast(`Document ${id} deleted`, 'info');
      fetchDocuments();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const canEdit = ['Admin', 'Engineer'].includes(user?.role_name);

  if (detailDocId) {
    return (
      <DocumentDetail
        documentId={detailDocId}
        onBack={() => setDetailDocId(null)}
      />
    );
  }

  const columns = [
    {
      header: 'Doc ID',
      key: 'id',
      sortable: true,
      render: (row) => (
        <span 
          onClick={() => setDetailDocId(row.id)}
          className="font-mono text-sky-400 font-bold hover:underline cursor-pointer"
        >
          {row.id}
        </span>
      )
    },
    {
      header: 'Document Name',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-100">{row.name}</p>
          <p className="text-xs text-slate-500 truncate max-w-xs">{row.description}</p>
        </div>
      )
    },
    {
      header: 'Product',
      key: 'product_name',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-300 font-medium">{row.product_name}</span>
    },
    {
      header: 'Type',
      key: 'file_type',
      sortable: true,
      render: (row) => <span className="px-2 py-0.5 bg-slate-800 text-sky-400 font-mono font-bold text-xs rounded">{row.file_type}</span>
    },
    {
      header: 'Version',
      key: 'current_version',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold rounded">
          V{row.current_version}
        </span>
      )
    },
    {
      header: 'Uploaded By',
      key: 'uploader_name',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.uploader_name}</span>
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setDetailDocId(row.id)}
            title="Version History & Details"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 transition flex items-center gap-1 text-xs"
          >
            <History className="w-3.5 h-3.5" /> Versions ({row.version_count || 1})
          </button>
          <a 
            href={documentApi.downloadUrl(row.id)}
            download
            title="Download Document"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 transition"
          >
            <Download className="w-4 h-4" />
          </a>
          {canEdit && (
            <button 
              onClick={() => handleDeleteDocument(row.id)}
              title="Delete Document"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Engineering Document Vault (Module 4)</h2>
          <p className="text-xs text-slate-400">Secure storage for CAD (STEP/DWG), PDF, specifications, and automated revision history.</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-emerald-600/25 transition shrink-0"
          >
            <Upload className="w-4 h-4" /> Upload Engineering File
          </button>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents by ID, name, or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Products</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.id}: {p.name}</option>)}
          </select>
        </div>

        <div>
          <select
            value={selectedFileType}
            onChange={(e) => setSelectedFileType(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All File Types</option>
            {fileTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <DataTable 
        columns={columns} 
        data={documents} 
        pageSize={10} 
        emptyMessage="No documents match your search filter." 
      />

      {/* Upload Document Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload New Engineering Document"
      >
        <form onSubmit={handleUploadDocument} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Associated Product *</label>
            <select
              required
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="">Select Product...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.id}: {p.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Document Title / Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. 3D CAD Solid Assembly Model"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Engineering File Attachment *</label>
            <input
              type="file"
              required
              onChange={(e) => setUploadFile(e.target.files[0])}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1">Supported formats: PDF, DOCX, XLSX, DWG, DXF, STEP, STL, PNG, JPG (Max 50MB)</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Description / Notes</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Initial engineering release specifications..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-emerald-600/20"
            >
              Upload Document (V1.0)
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
