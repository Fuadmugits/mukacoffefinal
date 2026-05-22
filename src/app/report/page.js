"use client";

import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useAuth } from '@/lib/AuthContext';
import { ChevronLeft, ChevronRight, BarChart3, Database } from 'lucide-react';

export default function Dashboard() {
  const { isOwner } = useAuth();
  const [sales, setSales] = useState([]);
  const [filter, setFilter] = useState('today'); // today, month, year
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 20;

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sales?filter=${filter}&page=${page}&limit=${limit}`);
      const data = await res.json();
      if (data && data.sales) {
        setSales(data.sales);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages || 1);
          setTotalCount(data.pagination.totalCount || 0);
        }
      } else {
        setSales([]);
      }
    } catch (err) {
      console.error(err);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [filter, page]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setPage(1);
  }, [filter]);

  // Add real-looking mock sale
  const addDummyData = async () => {
    if (!confirm('Apakah Anda yakin ingin menambahkan data simulasi transaksi? Data ini akan masuk ke database rekap.')) return;
    
    try {
      // Fetch some products to make dummy sales realistic
      const prodsRes = await fetch('/api/products');
      const products = await prodsRes.json();
      
      if (products.length === 0) {
        alert('Silakan tambah minimal 1 produk terlebih dahulu.');
        return;
      }

      // Pick a random product
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      const qty = Math.floor(Math.random() * 3) + 1;
      
      const dummyOrder = {
        items: [{
          product_id: randomProduct.id,
          name: randomProduct.name,
          quantity: qty,
          price: randomProduct.price
        }],
        total_amount: randomProduct.price * qty,
        payment_method: Math.random() > 0.5 ? 'cash' : 'qris',
        discount: 0,
        orderType: Math.random() > 0.5 ? 'dine-in' : 'takeaway',
        tableNumber: Math.random() > 0.5 ? 'A2' : 'B4',
        userId: 1,
        userName: 'Simulasi System'
      };

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dummyOrder)
      });
      
      if (res.ok) {
        fetchSales();
      } else {
        alert('Gagal membuat data simulasi.');
      }
    } catch (error) {
      console.error(error);
      alert('Gagal menghubungi API sales.');
    }
  };

  const handleExport = async () => {
    try {
      const res = await fetch(`/api/export-excel?filter=${filter}`);
      if (!res.ok) throw new Error('Failed to export');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rekap_Penjualan_${filter}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor data ke Excel.');
    }
  };

  // Hitung Ringkasan
  const totalOmset = sales.reduce((acc, sale) => acc + sale.omset, 0);
  const totalLabaKotor = sales.reduce((acc, sale) => acc + sale.labaKotor, 0);
  const totalLabaBersih = sales.reduce((acc, sale) => acc + sale.labaBersih, 0);

  // Format ke Rupiah (aman dari Hydration Mismatch)
  const formatIDR = (val) => {
    if (!mounted) return "Rp 0";
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  // Siapkan data untuk Recharts (harus urut ascending)
  const chartData = [...sales].reverse().map((sale) => ({
    name: new Date(sale.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
    Omset: sale.omset,
    LabaKotor: sale.labaKotor,
    LabaBersih: sale.labaBersih,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#121212] p-8 text-gray-900 dark:text-white transition-colors duration-300 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header & Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Dashboard Rekap Penjualan</h1>
            <p className="text-gray-500 dark:text-gray-400">Ringkasan Omset, HPP Realistis, dan Laba Bersih Bisnis Anda</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select 
              className="border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-black dark:focus:ring-white transition text-sm font-semibold"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="today">Hari Ini</option>
              <option value="yesterday">Kemarin</option>
              <option value="month">Bulan Ini</option>
              <option value="year">Tahun Ini</option>
            </select>
            <button 
              onClick={handleExport}
              className="bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white px-4 py-2 rounded-lg text-sm font-bold transition shadow-sm"
            >
              Export Excel
            </button>
            {isOwner && (
              <button 
                onClick={addDummyData}
                className="border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1.5"
              >
                <Database size={16} />
                <span>+ Simulasi Penjualan</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Penghasilan (Omset)</p>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">{formatIDR(totalOmset)}</h3>
          </div>
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Laba Kotor (Omset - HPP)</p>
            <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400">{formatIDR(totalLabaKotor)}</h3>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Dihitung otomatis dari HPP bahan baku per produk</p>
          </div>
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Laba Bersih</p>
            <h3 className="text-2xl font-black text-green-600 dark:text-green-400">{formatIDR(totalLabaBersih)}</h3>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Laba Kotor - Asumsi Biaya Operasional (30%)</p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
          <h2 className="text-lg font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 size={20} />
            <span>Tren Penjualan</span>
          </h2>
          {loading ? (
            <div className="h-80 flex items-center justify-center text-gray-400">Loading data...</div>
          ) : chartData.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-gray-400 text-sm">Belum ada data penjualan pada periode ini.</div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorOmset" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorLabaKotor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorLabaBersih" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-gray-800" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <YAxis width={80} axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} tickFormatter={(val) => `Rp ${val / 1000}K`} />
                  <Tooltip 
                    formatter={(value) => formatIDR(value)}
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                    }}
                    itemStyle={{ color: '#111827' }}
                    labelStyle={{ fontWeight: 'bold', color: '#111827' }}
                  />
                  <Legend wrapperStyle={{paddingTop: '20px', fontSize: 12}} />
                  <Area type="monotone" dataKey="Omset" stroke="#9CA3AF" strokeWidth={2} fillOpacity={1} fill="url(#colorOmset)" />
                  <Area type="monotone" dataKey="LabaKotor" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorLabaKotor)" />
                  <Area type="monotone" dataKey="LabaBersih" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorLabaBersih)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* History Pembelian */}
        <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Riwayat Transaksi Penjualan</h2>
            <span className="text-xs text-gray-400 font-semibold">Total: {totalCount} Transaksi</span>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading history...</div>
          ) : sales.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">Belum ada riwayat transaksi.</div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-[#252525] border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 font-semibold text-xs">
                      <th className="py-3 px-6">Waktu / Tanggal</th>
                      <th className="py-3 px-6">Order ID</th>
                      <th className="py-3 px-6">Tipe / Layanan</th>
                      <th className="py-3 px-6">Daftar Item</th>
                      <th className="py-3 px-6">Kasir / Penerima</th>
                      <th className="py-3 px-6">Metode</th>
                      <th className="py-3 px-6 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold">
                    {sales.map(sale => (
                      <tr key={sale.id} className="hover:bg-gray-50/50 dark:hover:bg-[#252525]/30 transition duration-150">
                        <td className="py-4 px-6 text-gray-500">
                          {new Date(sale.date).toLocaleString('id-ID')}
                        </td>
                        <td className="py-4 px-6 font-mono text-gray-400">#{sale.id}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sale.orderType === 'dine-in' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20'}`}>
                            {sale.orderType === 'dine-in' ? `Dine-in (Meja ${sale.tableNumber || '-'})` : 'Takeaway'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col gap-1 max-w-xs">
                            {sale.items && sale.items.map((item, idx) => (
                              <span key={idx} className="text-[11px] text-gray-800 dark:text-gray-200">
                                {item.quantity}x {item.name} <span className="text-gray-400 font-normal">(@ {formatIDR(item.price)})</span>
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-gray-600 dark:text-gray-400">{sale.userName || 'Kasir'}</td>
                        <td className="py-4 px-6 uppercase text-gray-500">{sale.paymentMethod || 'cash'}</td>
                        <td className="py-4 px-6 text-right font-bold text-gray-900 dark:text-white">
                          {formatIDR(sale.omset)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-[11px] text-gray-400 font-bold">Halaman {page} dari {totalPages}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 rounded-lg transition"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="p-2 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 rounded-lg transition"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
