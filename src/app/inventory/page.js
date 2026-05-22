"use client";

import { useState, useEffect } from 'react';
import { Package, Plus, Trash2, Edit, AlertCircle, Search, X } from 'lucide-react';

export default function Inventory() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Form states
  const [addForm, setAddForm] = useState({ name: '', unit: 'Kg', stock: 0 });
  const [editStockValue, setEditStockValue] = useState(0);

  const fetchMaterials = async () => {
    try {
      const res = await fetch('/api/materials');
      const data = await res.json();
      setMaterials(data);
    } catch (error) {
      console.error('Failed to fetch materials:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim()) return;

    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addForm.name,
          unit: addForm.unit,
          stock: Number(addForm.stock)
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setAddForm({ name: '', unit: 'Kg', stock: 0 });
        fetchMaterials();
      }
    } catch (error) {
      console.error('Error adding material:', error);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    try {
      const res = await fetch('/api/materials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedMaterial.id,
          stock: Number(editStockValue)
        })
      });
      if (res.ok) {
        setShowEditModal(false);
        setSelectedMaterial(null);
        fetchMaterials();
      }
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus bahan baku ini?')) return;

    try {
      const res = await fetch(`/api/materials?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchMaterials();
      }
    } catch (error) {
      console.error('Error deleting material:', error);
    }
  };

  const openEditModal = (material) => {
    setSelectedMaterial(material);
    setEditStockValue(material.stock);
    setShowEditModal(true);
  };

  const filteredMaterials = materials.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
              Inventory Bahan Baku
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Kelola stok ketersediaan bahan baku (ingredients) Muka Coffee di sini.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white px-5 py-3 rounded-xl font-semibold shadow-md transition duration-200"
          >
            <Plus size={20} />
            <span>Tambah Bahan</span>
          </button>
        </div>

        {/* Filters and Utilities */}
        <div className="flex bg-white dark:bg-[#1e1e1e] p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Cari bahan baku..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl pl-10 pr-4 py-3 border border-transparent focus:border-black dark:focus:border-white focus:bg-white dark:focus:bg-[#1e1e1e] outline-none transition duration-200"
            />
          </div>
        </div>

        {/* Stock Alert Warning */}
        {materials.some(m => m.stock <= 5) && (
          <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 p-4 rounded-xl border border-amber-200/50 dark:border-amber-900/30">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">Beberapa bahan baku memiliki stok yang kritis (di bawah atau sama dengan 5). Harap lakukan restock segera.</span>
          </div>
        )}

        {/* Table Content */}
        <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Memuat data bahan baku...
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-3">
              <Package size={48} className="opacity-30" />
              <p className="font-medium text-lg">Bahan baku tidak ditemukan</p>
              <p className="text-sm opacity-80">Silakan tambahkan bahan baru untuk memulai pencatatan.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#252525] border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 font-semibold text-sm">
                    <th className="py-4 px-6">Nama Bahan</th>
                    <th className="py-4 px-6">Satuan (Unit)</th>
                    <th className="py-4 px-6 text-center">Sisa Stok</th>
                    <th className="py-4 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                  {filteredMaterials.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50/50 dark:hover:bg-[#252525]/30 transition duration-150">
                      <td className="py-4 px-6 text-gray-900 dark:text-white font-semibold">{m.name}</td>
                      <td className="py-4 px-6 text-gray-500 dark:text-gray-400">{m.unit}</td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          m.stock <= 5 
                            ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50' 
                            : 'bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/50'
                        }`}>
                          {m.stock} {m.unit}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(m)}
                            className="flex items-center gap-1 bg-gray-100 hover:bg-black/10 hover:text-black text-gray-600 dark:bg-[#252525] dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white px-3.5 py-2 rounded-xl transition duration-200"
                            title="Update Stok"
                          >
                            <Edit size={16} />
                            <span className="hidden sm:inline text-sm">Update Stok</span>
                          </button>
                          <button
                            onClick={() => handleDelete(m.id)}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 px-3.5 py-2 rounded-xl transition duration-200"
                            title="Hapus"
                          >
                            <Trash2 size={16} />
                            <span className="hidden sm:inline text-sm">Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Tambah Bahan */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                  Tambah Bahan Baku
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Nama Bahan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Biji Kopi Arabica"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Satuan (Unit)
                  </label>
                  <select
                    value={addForm.unit}
                    onChange={(e) => setAddForm({ ...addForm, unit: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200 cursor-pointer"
                  >
                    <option value="Kg">Kilogram (Kg)</option>
                    <option value="Gram">Gram (g)</option>
                    <option value="Liter">Liter (L)</option>
                    <option value="Pcs">Pieces (Pcs)</option>
                    <option value="Pack">Pack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Stok Awal
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={addForm.stock}
                    onChange={(e) => setAddForm({ ...addForm, stock: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 p-3 border border-gray-200 dark:border-gray-800 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-150"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 p-3 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white rounded-xl font-semibold shadow-md transition duration-150"
                  >
                    Simpan Bahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Update Stok */}
        {showEditModal && selectedMaterial && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                  Update Stok
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Bahan: <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedMaterial.name}</span>
              </p>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Jumlah Stok Baru ({selectedMaterial.unit})
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editStockValue}
                    onChange={(e) => setEditStockValue(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 p-3 border border-gray-200 dark:border-gray-800 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-150"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 p-3 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white rounded-xl font-semibold shadow-md transition duration-150"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
