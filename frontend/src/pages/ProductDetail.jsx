import React, { useEffect, useState } from 'react';
import { productApi } from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';
import { 
  ArrowLeft, 
  Package, 
  FileText, 
  Cpu, 
  GitPullRequest, 
  History, 
  User, 
  Building,
  Calendar,
  IndianRupee
} from 'lucide-react';

export default function ProductDetail({ productId, onBack, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productApi.getProductById(productId)
      .then(res => setData(res))
      .catch(err => console.error('Product detail load error:', err))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Product Details...</div>;
  }

  if (!data || !data.product) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>Product not found.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg">Back to Products</button>
      </div>
    );
  }

  const { product, documents, bom, totalBomCost, ecrs, history } = data;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" /> Back to Products List
        </button>
        <StatusBadge status={product.status} />
      </div>

      {/* Main Info Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-sky-400 font-mono tracking-wider">{product.id}</span>
            <h1 className="text-2xl font-bold text-slate-100 mt-1">{product.name}</h1>
            <p className="text-sm text-slate-400 mt-2 max-w-3xl">{product.description || 'No description provided.'}</p>
          </div>
          <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 shrink-0">
            <IndianRupee className="w-6 h-6 text-emerald-400" />
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Total Roll-up BOM Cost</p>
              <p className="text-xl font-bold text-emerald-400">₹{totalBomCost.toFixed(2)} INR</p>
            </div>
          </div>
        </div>

        {/* Property Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 text-xs">
          <div>
            <p className="text-slate-500 uppercase font-semibold">Category</p>
            <p className="font-semibold text-slate-200 mt-1 text-sm">{product.category}</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">Product Owner</p>
            <p className="font-semibold text-slate-200 mt-1 text-sm">{product.owner_name}</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">Created Date</p>
            <p className="font-semibold text-slate-300 mt-1">{new Date(product.created_at).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-slate-500 uppercase font-semibold">Last Modified</p>
            <p className="font-semibold text-slate-300 mt-1">{new Date(product.updated_at).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Linked Modules Tabbed Containers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Linked Engineering Documents */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-400" /> Linked Documents ({documents.length})</span>
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {documents.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No documents uploaded for this product.</p>
            ) : (
              documents.map(d => (
                <div key={d.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-200">{d.name}</p>
                    <p className="text-slate-500 mt-0.5">{d.id} • V{d.current_version} • By {d.uploader_name}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 font-mono rounded">{d.file_type}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Linked BOM Items */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2"><Cpu className="w-4 h-4 text-purple-400" /> Bill of Materials ({bom.length} items)</span>
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {bom.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No BOM components defined for this product.</p>
            ) : (
              bom.map(b => (
                <div key={b.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-200">{b.part_number}: {b.part_name}</p>
                    <p className="text-slate-500 mt-0.5">{b.material} • Qty: {b.quantity} {b.unit} • {b.supplier}</p>
                  </div>
                  <span className="font-bold text-emerald-400">₹{(b.cost * b.quantity).toFixed(2)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Engineering Change Requests & History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Linked ECRs */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <GitPullRequest className="w-4 h-4 text-amber-400" /> Engineering Change History ({ecrs.length})
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {ecrs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No Engineering Change Requests recorded.</p>
            ) : (
              ecrs.map(e => (
                <div key={e.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{e.id}: {e.title}</span>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="text-slate-400 truncate">{e.reason}</p>
                  <p className="text-[10px] text-slate-500">Requested by: {e.requester_name} • Priority: {e.priority}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit Log History */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" /> Product Audit Trail
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No activity history logs.</p>
            ) : (
              history.map(l => (
                <div key={l.id} className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sky-400">{l.user_name || 'System'}</span>
                    <span className="text-[10px] text-slate-500">{new Date(l.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-300 font-medium mt-1">{l.action}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{l.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
