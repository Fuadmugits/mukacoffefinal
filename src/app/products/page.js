"use client";

import { useState, useEffect } from 'react';
import { PackageSearch, Plus, Trash2, Edit, Search, X, Star } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    costPrice: 0,
    priceDisplay: '',
    categoryId: '',
    isBestSeller: false
  });

  const fetchData = async () => {
    try {
      const [prodsRes, catsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);
      const prods = await prodsRes.json();
      const cats = await catsRes.json();
      setProducts(prods);
      setCategories(cats);
      
      if (cats.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: cats[0].id }));
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          costPrice: Number(formData.costPrice)
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setFormData({ name: '', description: '', price: 0, costPrice: 0, priceDisplay: '', categoryId: categories[0]?.id || '', isBestSeller: false });
        fetchData();
      } else {
        alert('Gagal menambahkan produk');
      }
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedProduct.id,
          ...formData,
          price: Number(formData.price),
          costPrice: Number(formData.costPrice)
        })
      });
      if (res.ok) {
        setShowEditModal(false);
        setSelectedProduct(null);
        fetchData();
      } else {
        alert('Gagal memperbarui produk');
      }
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan.')) return;

    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchData();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Gagal menghapus produk.');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Koneksi bermasalah. Gagal menghapus.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName })
      });
      if (res.ok) {
        const newCat = await res.json();
        setCategories([...categories, newCat]);
        setFormData({ ...formData, categoryId: newCat.id });
        setShowCategoryModal(false);
        setNewCategoryName('');
      } else {
        const data = await res.json();
        alert(data.error || 'Gagal menambahkan kategori');
      }
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Gagal menambahkan kategori');
    }
  };

  const openAddModal = () => {
    setFormData({ 
      name: '', 
      description: '', 
      price: 0, 
      costPrice: 0, 
      priceDisplay: '', 
      categoryId: categories[0]?.id || '', 
      isBestSeller: false 
    });
    setShowAddModal(true);
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      costPrice: product.costPrice || 0,
      priceDisplay: product.priceDisplay || '',
      categoryId: product.categoryId,
      isBestSeller: product.isBestSeller || false
    });
    setShowEditModal(true);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatIDR = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
              Menu Produk
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Kelola menu produk, harga, HPP, dan kategori yang tampil di sistem POS.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white px-5 py-3 rounded-xl font-semibold shadow-md transition duration-200"
          >
            <Plus size={20} />
            <span>Tambah Produk</span>
          </button>
        </div>

        {/* Filters and Utilities */}
        <div className="flex bg-white dark:bg-[#1e1e1e] p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Cari produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl pl-10 pr-4 py-3 border border-transparent focus:border-black dark:focus:border-white focus:bg-white dark:focus:bg-[#1e1e1e] outline-none transition duration-200"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Memuat data produk...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-3">
              <PackageSearch size={48} className="opacity-30" />
              <p className="font-medium text-lg">Produk tidak ditemukan</p>
              <p className="text-sm opacity-80">Silakan tambahkan produk baru.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#252525] border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 font-semibold text-sm">
                    <th className="py-4 px-6">Nama Produk</th>
                    <th className="py-4 px-6">Kategori</th>
                    <th className="py-4 px-6">HPP (Modal)</th>
                    <th className="py-4 px-6">Harga Jual</th>
                    <th className="py-4 px-6">Tampilan Harga</th>
                    <th className="py-4 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                  {filteredProducts.map((p) => {
                    const cat = categories.find(c => c.id === p.categoryId);
                    return (
                      <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-[#252525]/30 transition duration-150">
                        <td className="py-4 px-6 text-gray-900 dark:text-white font-semibold">
                          <div className="flex items-center gap-2">
                            <span>{p.name}</span>
                            {p.isBestSeller && (
                              <span className="inline-flex items-center gap-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded text-[10px] font-bold border border-amber-200 dark:border-amber-800">
                                <Star size={10} className="fill-amber-500 stroke-amber-500" /> BEST SELLER
                              </span>
                            )}
                          </div>
                          {p.description && <p className="text-xs text-gray-500 font-normal line-clamp-1 mt-1">{p.description}</p>}
                        </td>
                        <td className="py-4 px-6 text-gray-500 dark:text-gray-400">{cat ? cat.name : p.categoryId}</td>
                        <td className="py-4 px-6 text-gray-500 dark:text-gray-400">{formatIDR(p.costPrice || 0)}</td>
                        <td className="py-4 px-6 text-gray-900 dark:text-white font-bold">{formatIDR(p.price)}</td>
                        <td className="py-4 px-6 text-gray-500 dark:text-gray-400">{p.priceDisplay || '-'}</td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(p)}
                              className="flex items-center gap-1 bg-gray-100 hover:bg-black/10 hover:text-black text-gray-600 dark:bg-[#252525] dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white px-3 py-1.5 rounded-lg transition duration-200 text-xs"
                              title="Edit"
                            >
                              <Edit size={14} />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 px-3 py-1.5 rounded-lg transition duration-200 text-xs"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Tambah/Edit Produk */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                  {showAddModal ? 'Tambah Produk' : 'Edit Produk'}
                </h3>
                <button
                  onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200 h-20 resize-none"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 truncate">
                      Kategori
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                        className="flex-1 min-w-0 bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200 cursor-pointer"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setShowCategoryModal(true)}
                        className="bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white px-4 rounded-xl font-semibold shadow-md transition duration-200 flex items-center justify-center"
                        title="Tambah Kategori"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Harga Jual (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      HPP / Modal (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.costPrice}
                      onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                      className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Tampilan Harga (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Rp 25.000 - 30.000"
                      value={formData.priceDisplay}
                      onChange={(e) => setFormData({ ...formData, priceDisplay: e.target.value })}
                      className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                    />
                  </div>
                </div>
                
                <p className="text-xs text-gray-500">Gunakan format "Rp X - Y" jika memiliki varian ukuran Regular - Large agar dikenali sistem POS.</p>
                
                <div className="flex items-center gap-3 bg-gray-50 dark:bg-[#252525] p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                  <input
                    type="checkbox"
                    id="isBestSeller"
                    checked={formData.isBestSeller}
                    onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                    className="w-5 h-5 accent-black dark:accent-white cursor-pointer rounded"
                  />
                  <label htmlFor="isBestSeller" className="text-sm font-semibold text-gray-800 dark:text-gray-200 cursor-pointer flex flex-col">
                    <span className="flex items-center gap-1"><Star size={14} className="text-amber-500 fill-amber-500" /> Jadikan Menu Best Seller</span>
                    <span className="text-xs text-gray-500 font-normal mt-0.5">Produk akan ditandai dengan badge "Best Seller" di POS.</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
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

        {/* Modal Tambah Kategori */}
        {showCategoryModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
                  Tambah Kategori
                </h3>
                <button
                  onClick={() => setShowCategoryModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Nama Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Contoh: Minuman Dingin"
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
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
