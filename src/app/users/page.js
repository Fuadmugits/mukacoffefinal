"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Users as UsersIcon, Plus, Trash2, Edit, X, Key, Shield } from 'lucide-react';

export default function Users() {
  const { isOwner } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    pin: '',
    role: 'kasir'
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsersList(data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.pin.trim()) return;

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddModal(false);
        setFormData({ name: '', pin: '', role: 'kasir' });
        fetchUsers();
      } else {
        alert(data.error || 'Gagal menambahkan user');
      }
    } catch (error) {
      console.error('Error adding user:', error);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !formData.name.trim()) return;

    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedUser.id,
          ...formData
        })
      });
      const data = await res.json();
      if (res.ok) {
        setShowEditModal(false);
        setSelectedUser(null);
        fetchUsers();
      } else {
        alert(data.error || 'Gagal mengupdate user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) return;

    try {
      const res = await fetch(`/api/users?id=${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok) {
        fetchUsers();
      } else {
        alert(data.error || 'Gagal menghapus user.');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const openAddModal = () => {
    setFormData({ name: '', pin: '', role: 'kasir' });
    setShowAddModal(true);
  };

  const openEditModal = (userItem) => {
    setSelectedUser(userItem);
    setFormData({
      name: userItem.name,
      pin: '', // blank for security, only update if filled
      role: userItem.role
    });
    setShowEditModal(true);
  };

  if (!isOwner) {
    return <div className="p-8 text-center text-red-500 font-bold">Hanya Owner yang dapat mengakses halaman manajemen user.</div>;
  }

  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
              Manajemen User / Kasir
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Kelola user kasir, owner, dan ubah PIN login untuk sistem POS Muka Coffee.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white px-5 py-3 rounded-xl font-semibold shadow-md transition duration-200"
          >
            <Plus size={20} />
            <span>Tambah User</span>
          </button>
        </div>

        {/* Table Content */}
        <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Memuat data user...
            </div>
          ) : usersList.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-3">
              <UsersIcon size={48} className="opacity-30" />
              <p className="font-medium text-lg">User tidak ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#252525] border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 font-semibold text-sm">
                    <th className="py-4 px-6">Nama User</th>
                    <th className="py-4 px-6">Role</th>
                    <th className="py-4 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-[#252525]/30 transition duration-150">
                      <td className="py-4 px-6 text-gray-900 dark:text-white font-semibold flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-xs">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{u.name}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === 'owner' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/20' : 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(u)}
                            className="flex items-center gap-1 bg-gray-100 hover:bg-black/10 hover:text-black text-gray-600 dark:bg-[#252525] dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white px-3 py-1.5 rounded-lg transition duration-200 text-xs"
                          >
                            <Edit size={14} />
                            <span>Edit / PIN</span>
                          </button>
                          <button
                            onClick={() => handleDelete(u.id)}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 px-3 py-1.5 rounded-lg transition duration-200 text-xs"
                          >
                            <Trash2 size={14} />
                            <span>Hapus</span>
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

        {/* Modal Tambah/Edit User */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2" style={{ fontFamily: 'var(--font-playfair)' }}>
                  {showAddModal ? 'Tambah User' : 'Edit User'}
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
                    Nama User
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
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1">
                    <Key size={14} />
                    <span>PIN Login {showEditModal && <span className="text-[10px] text-gray-400 font-normal">(Isi hanya jika ingin ganti)</span>}</span>
                  </label>
                  <input
                    type="password"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    minLength="4"
                    maxLength="6"
                    required={showAddModal}
                    placeholder={showEditModal ? '••••' : 'Minimal 4 digit angka'}
                    value={formData.pin}
                    onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/[^0-9]/g, '') })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200 tracking-widest font-mono text-center text-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1">
                    <Shield size={14} />
                    <span>Role Hak Akses</span>
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-[#252525] text-gray-900 dark:text-white rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none transition duration-200 cursor-pointer"
                  >
                    <option value="kasir">KASIR</option>
                    <option value="owner">OWNER</option>
                  </select>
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

      </div>
    </div>
  );
}
