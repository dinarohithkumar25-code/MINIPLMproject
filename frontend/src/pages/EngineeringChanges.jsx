import React, { useState, useEffect } from 'react';
import DataTable from '../components/ui/DataTable';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';
import { ecrApi, productApi, documentApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Plus, Search, GitPullRequest, CheckCircle, XCircle, Clock, Eye, MessageSquare, AlertTriangle } from 'lucide-react';

export default function EngineeringChanges({ initialOpenNew }) {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [ecrs, setEcrs] = useState([]);
  const [products, setProducts] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  // Submit Modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(initialOpenNew || false);
  const [submitForm, setSubmitForm] = useState({
    title: '',
    product_id: '',
    reason: '',
    priority: 'Medium',
    assigned_to: '',
    document_id: ''
  });

  // Review Modal (Manager)
  const [selectedEcr, setSelectedEcr] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    status: 'Approved',
    comments: ''
  });

  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const statuses = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Closed'];

  const fetchECRs = async () => {
    setLoading(true);
    try {
      const res = await ecrApi.getECRs({
        status: selectedStatus,
        priority: selectedPriority
      });
      setEcrs(res.ecrs);
    } catch (err) {
      console.error('Fetch ECRs error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchECRs();
    productApi.getProducts({ limit: 100 }).then(res => setProducts(res.products)).catch(console.error);
    documentApi.getDocuments({ limit: 100 }).then(res => setDocuments(res.documents)).catch(console.error);
    if (user?.role_name === 'Admin' || user?.role_name === 'Manager') {
      authApi.getUsers().then(res => setUsersList(res.users)).catch(console.error);
    }
  }, [selectedStatus, selectedPriority]);

  const handleSubmitECR = async (e) => {
    e.preventDefault();
    try {
      const res = await ecrApi.createECR(submitForm);
      addToast(`Engineering Change Request ${res.ecr.id} submitted`, 'success');
      setIsSubmitModalOpen(false);
      setSubmitForm({ title: '', product_id: '', reason: '', priority: 'Medium', assigned_to: '', document_id: '' });
      fetchECRs();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleOpenReviewModal = (ecr) => {
    setSelectedEcr(ecr);
    setReviewForm({
      status: ecr.status === 'Pending' ? 'Approved' : ecr.status,
      comments: ecr.comments || ''
    });
    setIsReviewModalOpen(true);
  };

  const handleProcessReview = async (e) => {
    e.preventDefault();
    try {
      await ecrApi.reviewECR(selectedEcr.id, reviewForm);
      addToast(`ECR ${selectedEcr.id} review completed (${reviewForm.status})`, 'success');
      setIsReviewModalOpen(false);
      fetchECRs();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const isEngineerOrAdmin = ['Admin', 'Engineer'].includes(user?.role_name);
  const isManagerOrAdmin = ['Admin', 'Manager'].includes(user?.role_name);

  const columns = [
    {
      header: 'ECR Number',
      key: 'id',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-amber-400 font-bold">{row.id}</span>
    },
    {
      header: 'Title & Reason',
      key: 'title',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-100">{row.title}</p>
          <p className="text-xs text-slate-500 truncate max-w-sm">{row.reason}</p>
        </div>
      )
    },
    {
      header: 'Product',
      key: 'product_id',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-300 font-medium">{row.product_name} ({row.product_id})</span>
      )
    },
    {
      header: 'Priority',
      key: 'priority',
      sortable: true,
      render: (row) => <StatusBadge status={row.priority} />
    },
    {
      header: 'Status',
      key: 'status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Requester / Assignee',
      key: 'requester_name',
      sortable: true,
      render: (row) => (
        <div className="text-xs text-slate-400">
          <p>Req: <span className="text-slate-200">{row.requester_name}</span></p>
          <p className="text-slate-500">Rev: {row.reviewer_name || row.assignee_name || 'Unassigned'}</p>
        </div>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleOpenReviewModal(row)}
            title="Review / View ECR"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 transition flex items-center gap-1 text-xs"
          >
            <Eye className="w-3.5 h-3.5" /> Details
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Engineering Change Requests (ECR Module 7)</h2>
          <p className="text-xs text-slate-400">Formal engineering change order workflow with priority evaluation, document attachments, and manager approval logs.</p>
        </div>
        {isEngineerOrAdmin && (
          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-amber-600/25 transition shrink-0"
          >
            <Plus className="w-4 h-4" /> Submit ECR
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Statuses</option>
            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Priorities</option>
            {priorities.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <DataTable 
        columns={columns} 
        data={ecrs} 
        pageSize={10} 
        emptyMessage="No Engineering Change Requests found." 
      />

      {/* Submit ECR Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Engineering Change Request (ECR)"
      >
        <form onSubmit={handleSubmitECR} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">ECR Title / Subject *</label>
            <input
              type="text"
              required
              value={submitForm.title}
              onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
              placeholder="e.g. ECO Revision for Thermal Management Flange"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Target Product *</label>
              <select
                required
                value={submitForm.product_id}
                onChange={(e) => setSubmitForm({ ...submitForm, product_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              >
                <option value="">Select Product...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.id}: {p.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Priority *</label>
              <select
                value={submitForm.priority}
                onChange={(e) => setSubmitForm({ ...submitForm, priority: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              >
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Attach Supporting Engineering Document</label>
            <select
              value={submitForm.document_id}
              onChange={(e) => setSubmitForm({ ...submitForm, document_id: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="">No attachment (Optional)</option>
              {documents.map(d => <option key={d.id} value={d.id}>{d.id}: {d.name} (V{d.current_version})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Engineering Change Justification / Reason *</label>
            <textarea
              rows={4}
              required
              value={submitForm.reason}
              onChange={(e) => setSubmitForm({ ...submitForm, reason: e.target.value })}
              placeholder="Describe physical defect, field test failure, or design optimization requirement..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-amber-600/20"
            >
              Submit ECR
            </button>
          </div>
        </form>
      </Modal>

      {/* Review / View ECR Modal */}
      {selectedEcr && (
        <Modal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          title={`ECR Review & Details: ${selectedEcr.id}`}
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 font-mono">{selectedEcr.id}</span>
                <StatusBadge status={selectedEcr.status} />
              </div>
              <h4 className="text-base font-bold text-slate-100">{selectedEcr.title}</h4>
              <p className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800">{selectedEcr.reason}</p>
              <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 pt-2">
                <p>Product: <span className="text-slate-200 font-semibold">{selectedEcr.product_name}</span></p>
                <p>Priority: <span className="text-slate-200 font-semibold">{selectedEcr.priority}</span></p>
                <p>Submitted By: <span className="text-slate-200 font-semibold">{selectedEcr.requester_name}</span></p>
                <p>Submitted Date: <span className="text-slate-200 font-semibold">{new Date(selectedEcr.created_at).toLocaleDateString()}</span></p>
              </div>
            </div>

            {/* Manager Approval Form */}
            {isManagerOrAdmin ? (
              <form onSubmit={handleProcessReview} className="space-y-4 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Manager Review Decision</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Decision Status</label>
                    <select
                      value={reviewForm.status}
                      onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                    >
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Manager Comments & Approval Notes</label>
                  <textarea
                    rows={3}
                    value={reviewForm.comments}
                    onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
                    placeholder="Enter review decision notes, tooling instructions, or rejection reasons..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow-lg"
                  >
                    Submit Decision ({reviewForm.status})
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-3 bg-slate-950 rounded-lg text-xs text-slate-400">
                <p className="font-semibold text-slate-300">Manager Review Comments:</p>
                <p className="mt-1">{selectedEcr.comments || 'No review comments logged yet.'}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
