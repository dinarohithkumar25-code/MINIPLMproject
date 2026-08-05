import React, { useState, useEffect } from 'react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { bomApi, productApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Plus, Search, Cpu, Printer, Download, Edit2, Trash2, IndianRupee, Layers } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function BOM({ initialOpenNew }) {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [bomItems, setBomItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');

  const [totalCost, setTotalCost] = useState(0);
  const [totalComponents, setTotalComponents] = useState(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(initialOpenNew || false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    product_id: '',
    part_number: '',
    part_name: '',
    material: '',
    quantity: 1,
    unit: 'pcs',
    supplier: '',
    cost: 0
  });

  const fetchBOM = async () => {
    setLoading(true);
    try {
      const res = await bomApi.getBOM({
        search,
        product_id: selectedProductId
      });
      setBomItems(res.bomItems);
      setTotalCost(res.totalEstimatedCost);
      setTotalComponents(res.totalComponents);
    } catch (err) {
      console.error('Fetch BOM error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBOM();
    productApi.getProducts({ limit: 100 }).then(res => setProducts(res.products)).catch(console.error);
  }, [search, selectedProductId]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      product_id: selectedProductId || (products[0] ? products[0].id : ''),
      part_number: '',
      part_name: '',
      material: '',
      quantity: 1,
      unit: 'pcs',
      supplier: '',
      cost: 0
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      product_id: item.product_id,
      part_number: item.part_number,
      part_name: item.part_name,
      material: item.material,
      quantity: item.quantity,
      unit: item.unit,
      supplier: item.supplier || '',
      cost: item.cost
    });
    setIsModalOpen(true);
  };

  const handleSaveBOM = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await bomApi.updateBOMItem(editingItem.id, formData);
        addToast(`BOM item ${formData.part_number} updated`, 'success');
      } else {
        await bomApi.createBOMItem(formData);
        addToast(`BOM item added successfully`, 'success');
      }
      setIsModalOpen(false);
      fetchBOM();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteBOM = async (id, partNo) => {
    if (!window.confirm(`Are you sure you want to delete BOM component ${partNo}?`)) return;
    try {
      await bomApi.deleteBOMItem(id);
      addToast(`BOM component ${partNo} deleted`, 'info');
      fetchBOM();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const exportToExcel = () => {
    const exportData = bomItems.map(b => ({
      'BOM Number': b.bom_number,
      'Product ID': b.product_id,
      'Product Name': b.product_name,
      'Part Number': b.part_number,
      'Part Name': b.part_name,
      'Material': b.material,
      'Quantity': b.quantity,
      'Unit': b.unit,
      'Supplier': b.supplier,
      'Unit Cost (INR)': b.cost,
      'Total Part Cost (INR)': (b.cost * b.quantity).toFixed(2)
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'BOM Export');
    XLSX.writeFile(workbook, `MiniPLM_BOM_Export_${selectedProductId || 'All'}.xlsx`);
    addToast('BOM exported to Excel successfully', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const canEdit = ['Admin', 'Engineer'].includes(user?.role_name);

  const columns = [
    {
      header: 'BOM Number',
      key: 'bom_number',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-sky-400 font-bold">{row.bom_number}</span>
    },
    {
      header: 'Product',
      key: 'product_id',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-100">{row.product_id}</p>
          <p className="text-xs text-slate-500 truncate max-w-xs">{row.product_name}</p>
        </div>
      )
    },
    {
      header: 'Part Number',
      key: 'part_number',
      sortable: true,
      render: (row) => <span className="font-mono font-bold text-slate-200">{row.part_number}</span>
    },
    {
      header: 'Part Name',
      key: 'part_name',
      sortable: true,
      render: (row) => <span className="font-medium text-slate-200">{row.part_name}</span>
    },
    {
      header: 'Material',
      key: 'material',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.material}</span>
    },
    {
      header: 'Quantity & Unit',
      key: 'quantity',
      sortable: true,
      render: (row) => <span className="font-semibold text-slate-300">{row.quantity} {row.unit}</span>
    },
    {
      header: 'Supplier',
      key: 'supplier',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.supplier || 'N/A'}</span>
    },
    {
      header: 'Unit Cost',
      key: 'cost',
      sortable: true,
      render: (row) => <span className="text-xs font-mono text-slate-300">₹{parseFloat(row.cost).toFixed(2)}</span>
    },
    {
      header: 'Extended Cost',
      key: 'total_cost',
      render: (row) => <span className="font-bold text-emerald-400 font-mono">₹{(row.cost * row.quantity).toFixed(2)}</span>
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => canEdit && (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleOpenEditModal(row)}
            title="Edit BOM Component"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDeleteBOM(row.id, row.part_number)}
            title="Delete Component"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 transition"
          >
            <Trash2 className="w-4 h-4" />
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
          <h2 className="text-lg font-bold text-slate-100">Bill of Materials Management (Module 6)</h2>
          <p className="text-xs text-slate-400">Component structure, material specs, supplier sourcing, and automatic cost roll-up calculations.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow transition"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-lg shadow transition"
          >
            <Printer className="w-4 h-4" /> Print BOM
          </button>
          {canEdit && (
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-sky-600/25 transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Add BOM Item
            </button>
          )}
        </div>
      </div>

      {/* Summary Cost Roll-up Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Total Components Displayed</p>
            <p className="text-2xl font-bold text-slate-100 mt-1">{totalComponents} Parts</p>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Estimated Product Roll-up Cost</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">₹{totalCost.toFixed(2)} INR</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search BOM by part #, name, material, supplier..."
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
            <option value="">Filter by Product...</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.id}: {p.name}</option>)}
          </select>
        </div>
      </div>

      {/* Printable Area Wrapper */}
      <div id="printable-area">
        <DataTable 
          columns={columns} 
          data={bomItems} 
          pageSize={15} 
          emptyMessage="No Bill of Materials items found." 
        />
      </div>

      {/* Create / Edit BOM Item Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit BOM Item ${editingItem.part_number}` : 'Add Component to BOM'}
      >
        <form onSubmit={handleSaveBOM} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Target Product *</label>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Part Number (Optional)</label>
              <input
                type="text"
                placeholder="Auto-generated if empty"
                value={formData.part_number}
                onChange={(e) => setFormData({ ...formData, part_number: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Part Name *</label>
              <input
                type="text"
                required
                value={formData.part_name}
                onChange={(e) => setFormData({ ...formData, part_name: e.target.value })}
                placeholder="e.g. Precision Ball Bearing 6204-ZZ"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Material Specification *</label>
              <input
                type="text"
                required
                value={formData.material}
                onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                placeholder="e.g. 316 Stainless Steel"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Quantity *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Unit *</label>
              <input
                type="text"
                required
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="pcs, meter, set, kg"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Supplier / Sourcing</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="e.g. FastenerCorp LLC"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Unit Cost (₹ INR) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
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
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-sky-600/20"
            >
              Save BOM Component
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
