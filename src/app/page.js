"use client";

import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Plus, ArrowLeft, Check, AlertCircle, Trash2, Star, Search, Percent, Hash } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function POS() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Order settings
  const [orderType, setOrderType] = useState('dine-in'); // dine-in, takeaway
  const [discount, setDiscount] = useState(0); // nominal Rp
  const [applyTax, setApplyTax] = useState(false); // toggle tax

  // Modals state
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sizeOptions, setSizeOptions] = useState([]);
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);

  const [showPaymentSelectModal, setShowPaymentSelectModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash');
  const [cashReceived, setCashReceived] = useState('');
  const [cashChange, setCashChange] = useState(0);

  // Clean emoji from strings
  const cleanName = (str) => {
    if (!str) return '';
    return str.replace(/[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[🏅🥇🏆]/gu, '').trim();
  };

  useEffect(() => {
    setMounted(true);
    // Load products and categories
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]).then(([prods, cats]) => {
      const cleanedProds = prods.map(p => ({ ...p, name: cleanName(p.name) }));
      const cleanedCats = cats.map(c => ({ ...c, name: cleanName(c.name) }));
      setProducts(cleanedProds);
      setCategories(cleanedCats);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      alert('Gagal memuat data menu. Coba refresh halaman.');
      setLoading(false);
    });

    // Load persisted cart
    try {
      const savedCart = localStorage.getItem('muka_cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save cart when changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('muka_cart', JSON.stringify(cart));
    }
  }, [cart, mounted]);

  // Keyboard Shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      // F2 to start Checkout
      if (e.key === 'F2' && cart.length > 0 && !showPaymentSelectModal && !showPaymentModal) {
        e.preventDefault();
        startCheckoutProcess();
      }
      // Esc to close modal
      if (e.key === 'Escape') {
        setShowSizeModal(false);
        setShowPaymentSelectModal(false);
        setShowPaymentModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, showPaymentSelectModal, showPaymentModal]);

  const formatIDR = (price) => {
    if (!mounted) return "Rp 0";
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = applyTax ? subtotal * 0.1 : 0;
  const totalBeforeDiscount = subtotal + tax;
  const total = Math.max(0, totalBeforeDiscount - discount);

  const getQuickCashOptions = () => {
    const options = new Set();
    options.add(Math.ceil(total));
    const rounds = [10000, 20000, 50000, 100000, 200000];
    rounds.forEach(r => { if (r > total) options.add(r); });
    return Array.from(options).sort((a, b) => a - b).slice(0, 4);
  };

  // Filtering
  const filteredProducts = products.filter(p => {
    const matchCategory = activeCategory === 'all' || p.categoryId === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchCategory && matchSearch;
  });

  const handleProductClick = (product) => {
    if (product.priceDisplay && product.priceDisplay.includes('-')) {
      const prices = product.priceDisplay.replace(/Rp /g, '').replace(/\./g, '').split(' - ');
      if (prices.length === 2) {
        setSizeOptions([
          { name: 'Regular', price: parseInt(prices[0]) },
          { name: 'Large', price: parseInt(prices[1]) }
        ]);
        setSelectedProduct(product);
        setShowSizeModal(true);
        return;
      }
    }
    addToCart(product, product.price);
  };

  const addToCart = (product, price, sizeName = null) => {
    const itemName = sizeName ? `${product.name} (${sizeName})` : product.name;
    const cartItemId = sizeName ? `${product.id}-${sizeName}` : product.id.toString();
    setCart(prev => {
      const existing = prev.find(i => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map(i => i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, cartItemId, name: itemName, price, quantity: 1 }];
    });
    setShowSizeModal(false);
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.cartItemId === cartItemId) return { ...item, quantity: item.quantity + delta };
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (cartItemId) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const startCheckoutProcess = () => {
    if (cart.length === 0) return;
    setCashReceived('');
    setCashChange(0);
    setSelectedPaymentMethod('cash');
    setShowPaymentSelectModal(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    const receivedAmount = selectedPaymentMethod === 'cash' ? parseFloat(cashReceived || 0) : total;
    const changeAmount = selectedPaymentMethod === 'cash' ? cashChange : 0;

    const orderData = {
      items: cart.map(item => ({
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      total_amount: totalBeforeDiscount,
      payment_method: selectedPaymentMethod,
      discount: discount,
      orderType: orderType,
      userId: user?.id || null,
      userName: user?.name || 'Kasir'
    };

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();
      if (data.success) {
        setPaymentDetails({
          orderId: data.order.id,
          date: new Date(data.order.date).toLocaleString('id-ID'),
          subtotal,
          tax,
          discount,
          total,
          items: cart.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
          paymentMethod: selectedPaymentMethod,
          cashReceived: receivedAmount,
          cashChange: changeAmount,
          orderType,
          kasirName: user?.name || 'Kasir'
        });
        
        setShowPaymentSelectModal(false);
        setShowPaymentModal(true);
        setCart([]); // Clear cart
        localStorage.removeItem('muka_cart'); // Clear persisted cart
        setDiscount(0); // Reset discount
        setApplyTax(false); // Reset tax
      } else {
        alert(data.error || 'Checkout gagal.');
      }
    } catch (err) {
      console.error(err);
      alert('Koneksi bermasalah. Gagal checkout.');
    }
  };

  // Cetak Struk - Now prints all item details!
  const handleCetakStruk = () => {
    if (!paymentDetails) return;

    const itemRows = paymentDetails.items.map(item => `
      <tr>
        <td style="padding:4px 0;">${item.name}<br/><span style="color:#555;">${item.quantity} x Rp ${item.price.toLocaleString('id-ID')}</span></td>
        <td style="text-align:right;vertical-align:bottom;padding:4px 0;">Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</td>
      </tr>
    `).join('');

    const discountSection = paymentDetails.discount > 0 ? `
      <tr><td style="color:#555;padding:3px 0;">Diskon</td><td style="text-align:right;padding:3px 0;color:red;">-Rp ${paymentDetails.discount.toLocaleString('id-ID')}</td></tr>
    ` : '';

    const cashSection = paymentDetails.paymentMethod === 'cash' ? `
      <tr><td style="color:#555;padding:3px 0;">Tunai Diterima</td><td style="text-align:right;padding:3px 0;">Rp ${Number(paymentDetails.cashReceived).toLocaleString('id-ID')}</td></tr>
      <tr><td style="color:#555;padding:3px 0;">Kembalian</td><td style="text-align:right;padding:3px 0;font-weight:bold;">Rp ${Number(paymentDetails.cashChange).toLocaleString('id-ID')}</td></tr>
    ` : '';

    const strukcontent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Struk Muka Coffee</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Courier New', monospace; font-size: 12px; width: 280px; padding: 12px; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .divider { border-top: 1px dashed #000; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 2px 0; vertical-align: top; }
    td:last-child { text-align: right; }
    .total-row td { font-weight: bold; font-size: 13px; border-top: 1px solid #000; padding-top: 6px; }
    @media print {
      body { width: 100%; }
      @page { margin: 0; size: 58mm auto; }
    }
  </style>
</head>
<body>
  <div class="center bold" style="font-size:16px;margin-bottom:2px;">MUKA COFFEE</div>
  <div class="center" style="font-size:10px;color:#555;margin-bottom:4px;">Coffee & Tea Sejak 2019</div>
  <div class="center" style="font-size:9px;color:#555;margin-bottom:10px;">Babakan Karawang, Cianjur</div>
  <div class="divider"></div>
  <table>
    <tr><td style="color:#555;">Order ID</td><td>#${paymentDetails.orderId}</td></tr>
    <tr><td style="color:#555;">Tanggal</td><td>${paymentDetails.date}</td></tr>
    <tr><td style="color:#555;">Layanan</td><td style="font-weight:bold;text-transform:uppercase;">${paymentDetails.orderType === 'dine-in' ? 'Dine-in' : 'Takeaway'}</td></tr>
    <tr><td style="color:#555;">Kasir</td><td>${paymentDetails.kasirName}</td></tr>
    <tr><td style="color:#555;">Metode</td><td style="text-transform:uppercase;">${paymentDetails.paymentMethod === 'cash' ? 'TUNAI' : paymentDetails.paymentMethod}</td></tr>
  </table>
  <div class="divider"></div>
  <div style="font-weight:bold;margin-bottom:4px;">PESANAN:</div>
  <table>
    ${itemRows}
  </table>
  <div class="divider"></div>
  <table>
    <tr><td style="color:#555;">Subtotal</td><td>Rp ${paymentDetails.subtotal.toLocaleString('id-ID')}</td></tr>
    ${paymentDetails.tax > 0 ? `<tr><td style="color:#555;">Pajak (10%)</td><td>Rp ${paymentDetails.tax.toLocaleString('id-ID')}</td></tr>` : ''}
    ${discountSection}
    <tr class="total-row"><td>TOTAL</td><td>Rp ${paymentDetails.total.toLocaleString('id-ID')}</td></tr>
    ${cashSection}
  </table>
  <div class="divider"></div>
  <div class="center" style="margin-top:12px;font-size:11px;">Terima Kasih atas Kunjungan Anda!</div>
  <div class="center" style="font-size:9px;color:#888;margin-top:4px;">Muka Coffee</div>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;border:none;';
    document.body.appendChild(iframe);
    
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(strukcontent);
    doc.close();
    
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 2000);
    }, 500);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full text-gray-500 font-medium">Loading menu Muka Coffee...</div>;
  }

  return (
    <div className="flex h-full w-full">
      {/* Main Menu Area */}
      <div className="flex-1 flex flex-col h-full bg-[#f8f9fa] dark:bg-[#121212] transition-colors">
        <header className="p-6 bg-white dark:bg-[#1e1e1e] border-b border-gray-200 dark:border-gray-800 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/image.png" alt="Muka Coffee Logo" className="h-14 w-auto object-contain dark:invert transition-all duration-300" />
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700"></div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 text-gray-400 dark:text-gray-500" size={16} />
              <input
                type="text"
                placeholder="Cari kopi, cemilan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-[#252525] hover:bg-gray-100 dark:hover:bg-[#2d2d2d] focus:bg-white dark:focus:bg-[#1e1e1e] text-xs font-semibold rounded-lg border border-transparent focus:border-gray-200 dark:focus:border-gray-700 outline-none transition"
              />
            </div>
          </div>
          <div className="text-right text-xs font-medium text-gray-400 dark:text-gray-500">
            {mounted ? new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}
          </div>
        </header>

        {/* Categories Bar */}
        <div className="px-6 py-4 overflow-x-auto whitespace-nowrap scrollbar-hide border-b border-gray-200 dark:border-gray-800">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition border ${activeCategory === 'all' ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm' : 'bg-white dark:bg-[#1e1e1e] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              Semua Menu
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition border ${activeCategory === cat.id ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm' : 'bg-white dark:bg-[#1e1e1e] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <AlertCircle size={40} className="mb-2 opacity-50" />
              <p className="text-sm font-semibold">Tidak ada menu yang cocok</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                <div 
                  key={product.id} 
                  onClick={() => handleProductClick(product)}
                  className="bg-white dark:bg-[#1e1e1e] rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100 dark:border-gray-800/80 hover:border-black dark:hover:border-white group flex flex-col justify-between min-h-[120px]"
                >
                  <div>
                    <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100 mb-1 group-hover:text-black dark:group-hover:text-white transition-colors">
                      {product.name}
                      {product.isBestSeller && (
                        <span className="ml-1 inline-flex items-center gap-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 px-1 py-0.5 rounded text-[8px] font-extrabold align-middle border border-amber-100 dark:border-amber-900/50">
                          <Star size={8} className="fill-amber-500 stroke-amber-500" /> BEST
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 line-clamp-2 leading-normal">{product.description}</p>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 dark:border-gray-800/60">
                    <div className="font-extrabold text-sm text-gray-900 dark:text-white">
                      {product.priceDisplay || formatIDR(product.price)}
                    </div>
                    <div className="w-7 h-7 rounded-full bg-gray-50 dark:bg-gray-800 group-hover:bg-black dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-black flex items-center justify-center text-gray-400 transition-all">
                      <Plus size={14} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-96 bg-white dark:bg-[#1e1e1e] border-l border-gray-200 dark:border-gray-800 flex flex-col shadow-xl z-10 transition-colors">
        <div className="p-5 border-b border-gray-200 dark:border-gray-800 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-800 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Pesanan Baru</h2>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Kasir: <span className="font-semibold text-gray-700 dark:text-gray-300">{user?.name || 'Kasir'}</span></p>
            </div>
            
            {/* Dine-in vs Takeaway Toggle */}
            <div className="flex bg-gray-100 dark:bg-[#252525] p-1 rounded-lg border border-gray-200/50 dark:border-gray-700">
              <button 
                onClick={() => setOrderType('dine-in')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold transition ${orderType === 'dine-in' ? 'bg-white dark:bg-[#1e1e1e] text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                Dine-in
              </button>
              <button 
                onClick={() => setOrderType('takeaway')}
                className={`px-3 py-1 rounded-md text-[10px] font-bold transition ${orderType === 'takeaway' ? 'bg-white dark:bg-[#1e1e1e] text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                Takeaway
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingCart size={36} className="mb-2 text-gray-200 dark:text-gray-700" />
              <p className="text-xs font-semibold">Keranjang kosong</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.cartItemId} className="flex justify-between items-center bg-gray-50 dark:bg-[#252525] p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="font-semibold text-xs text-gray-800 dark:text-gray-200 truncate">{item.name}</h4>
                    <p className="text-black dark:text-white font-extrabold text-xs mt-0.5">{formatIDR(item.price * item.quantity)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => removeFromCart(item.cartItemId)} className="w-7 h-7 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition">
                      <Trash2 size={14} />
                    </button>
                    <div className="flex items-center gap-1.5 bg-white dark:bg-[#1e1e1e] rounded-md p-0.5 shadow-sm border border-gray-200 dark:border-gray-700">
                      <button onClick={() => updateQuantity(item.cartItemId, -1)} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded font-bold text-xs">-</button>
                      <span className="w-4 text-center text-xs font-bold dark:text-gray-200">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartItemId, 1)} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-950/20 rounded font-bold text-xs">+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Summary Panel */}
        <div className="p-5 bg-gray-50 dark:bg-[#252525] border-t border-gray-200 dark:border-gray-800 mt-auto space-y-4">
          <div className="space-y-2 text-xs font-semibold">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-500 py-1">
              <div className="flex items-center gap-2">
                <span>Pajak (10%)</span>
                <button
                  onClick={() => setApplyTax(!applyTax)}
                  className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${applyTax ? 'bg-black dark:bg-white' : 'bg-gray-300 dark:bg-gray-600'}`}
                  title="Toggle Pajak"
                >
                  <span className={`inline-block h-3 w-3 transform rounded-full bg-white dark:bg-black transition-transform ${applyTax ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <span>{formatIDR(tax)}</span>
            </div>

            {/* Discount selector */}
            <div className="flex justify-between items-center py-1">
              <span className="text-gray-500">Diskon</span>
              <div className="flex items-center gap-1 bg-white dark:bg-[#1e1e1e] rounded px-1.5 py-0.5 border border-gray-200 dark:border-gray-700">
                <Percent size={10} className="text-gray-400" />
                <select 
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="bg-transparent border-none text-[10px] font-bold outline-none cursor-pointer dark:text-white"
                >
                  <option value="0">Tanpa Diskon</option>
                  <option value="5000">Rp 5.000</option>
                  <option value="10000">Rp 10.000</option>
                  <option value="15000">Rp 15.000</option>
                  <option value="20000">Rp 20.000</option>
                  <option value="25000">Rp 25.000</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between font-extrabold text-base text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>Total Tagihan</span>
              <span className="text-black dark:text-white">{formatIDR(total)}</span>
            </div>
          </div>
          <button 
            onClick={startCheckoutProcess}
            disabled={cart.length === 0}
            className="w-full bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 disabled:bg-gray-300 disabled:dark:bg-gray-700 text-white py-3.5 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition disabled:shadow-none"
          >
            Proses Bayar (F2)
          </button>
        </div>
      </div>

      {/* Size Selection Modal */}
      {showSizeModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold mb-1 text-center dark:text-white">Pilih Ukuran</h3>
            <p className="text-gray-400 text-center text-xs mb-5">{selectedProduct.name}</p>
            <div className="flex flex-col gap-2">
              {sizeOptions.map(option => (
                <button
                  key={option.name}
                  onClick={() => addToCart(selectedProduct, option.price, option.name)}
                  className="flex justify-between items-center w-full p-3.5 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                >
                  <span className="font-semibold text-xs text-gray-600 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">{option.name}</span>
                  <span className="font-bold text-xs text-gray-900 dark:text-white group-hover:text-black dark:group-hover:text-white">{formatIDR(option.price)}</span>
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowSizeModal(false)}
              className="mt-5 w-full p-2.5 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition font-semibold"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Payment Selection & Checkout Confirmation Modal */}
      {showPaymentSelectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Left: Summary */}
            <div className="w-full md:w-5/12 bg-gray-50 dark:bg-[#252525] p-5 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800 flex flex-col justify-between overflow-y-auto">
              <div>
                <button 
                  onClick={() => setShowPaymentSelectModal(false)}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-black dark:hover:text-white transition mb-5 text-[10px] font-bold"
                >
                  <ArrowLeft size={14} />
                  <span>Kembali</span>
                </button>
                <h3 className="text-sm font-bold mb-3 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Ringkasan Order</h3>
                <div className="space-y-2 max-h-[35vh] overflow-y-auto pr-1 scrollbar-hover">
                  {cart.map(item => (
                    <div key={item.cartItemId} className="flex justify-between items-center text-xs bg-white dark:bg-[#1e1e1e] p-2.5 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800/80">
                      <div className="min-w-0 flex-1 pr-2">
                        <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{item.name}</p>
                        <p className="text-[9px] text-gray-400">{item.quantity} x {formatIDR(item.price)}</p>
                      </div>
                      <p className="font-extrabold text-gray-900 dark:text-white">{formatIDR(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 pt-5 border-t border-gray-200 dark:border-gray-700 space-y-2 text-[10px] font-bold">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>{formatIDR(subtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-400 py-0.5">
                  <div className="flex items-center gap-2">
                    <span>Pajak (10%)</span>
                    <button
                      onClick={() => setApplyTax(!applyTax)}
                      className={`relative inline-flex h-3 w-6 items-center rounded-full transition-colors ${applyTax ? 'bg-black dark:bg-white' : 'bg-gray-300 dark:bg-gray-600'}`}
                      title="Toggle Pajak"
                    >
                      <span className={`inline-block h-2 w-2 transform rounded-full bg-white dark:bg-black transition-transform ${applyTax ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <span>{formatIDR(tax)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Diskon</span>
                    <span>-{formatIDR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-gray-900 dark:text-white pt-2.5 border-t border-gray-200 dark:border-gray-700">
                  <span>Total Bayar</span>
                  <span>{formatIDR(total)}</span>
                </div>
              </div>
            </div>
            
            {/* Right: Payment confirmation */}
            <div className="w-full md:w-7/12 p-6 flex flex-col justify-between overflow-y-auto">
              <div>
                <h3 className="text-sm font-bold mb-4 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Konfirmasi Pembayaran</h3>
                
                {/* Method selector */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button
                    onClick={() => { setSelectedPaymentMethod('cash'); setCashReceived(''); setCashChange(0); }}
                    className={`py-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition ${selectedPaymentMethod === 'cash' ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white'}`}
                  >
                    <span className="text-xs font-bold">TUNAI (CASH)</span>
                  </button>
                  <button
                    onClick={() => { setSelectedPaymentMethod('qris'); setCashReceived(total.toString()); setCashChange(0); }}
                    className={`py-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition ${selectedPaymentMethod === 'qris' ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white'}`}
                  >
                    <span className="text-xs font-bold">QRIS</span>
                  </button>
                </div>
                
                {selectedPaymentMethod === 'cash' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1.5">Uang Diterima (Rp)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 font-bold text-xs text-gray-400">Rp</span>
                        <input 
                          type="number" 
                          placeholder="0"
                          value={cashReceived}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCashReceived(val);
                            if (val) {
                              setCashChange(parseFloat(val) - total);
                            } else {
                              setCashChange(0);
                            }
                          }}
                          className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-bold outline-none focus:ring-1 focus:ring-black dark:focus:ring-white transition"
                        />
                      </div>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 mb-1.5">Pilihan Uang Pas & Cepat</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {getQuickCashOptions().map(amount => (
                          <button
                            key={amount}
                            onClick={() => {
                              setCashReceived(amount.toString());
                              setCashChange(amount - total);
                            }}
                            className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 px-3 py-1.5 rounded-lg text-[10px] font-bold text-gray-700 dark:text-gray-200 transition"
                          >
                            {amount === Math.ceil(total) ? 'Uang Pas' : formatIDR(amount)}
                          </button>
                        ))}
                      </div>
                    </div>
                    {parseFloat(cashReceived) >= total && (
                      <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 p-3 rounded-lg flex justify-between items-center text-green-700 dark:text-green-400 text-xs font-bold">
                        <span>Kembalian</span>
                        <span className="text-sm font-extrabold">{formatIDR(cashChange)}</span>
                      </div>
                    )}
                    {cashReceived && parseFloat(cashReceived) < total && (
                      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 p-3 rounded-lg flex items-center gap-1.5 text-red-700 dark:text-red-400 font-semibold text-[10px]">
                        <AlertCircle size={12} />
                        <span>Pembayaran kurang dari total tagihan!</span>
                      </div>
                    )}
                  </div>
                )}

                {selectedPaymentMethod === 'qris' && (
                  <div className="bg-gray-50 dark:bg-[#252525] p-5 rounded-lg border border-gray-100 dark:border-gray-800 text-center animate-in fade-in duration-200">
                    <p className="text-xs text-gray-500 font-medium">Tunjukkan kode QR dinamis ini kepada pelanggan untuk discan:</p>
                    <div className="w-32 h-32 bg-white rounded-lg mx-auto my-4 border flex items-center justify-center font-bold text-gray-400 text-xs shadow-sm">
                      QRIS Dynamic
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold">Tekan tombol di bawah jika pelanggan sudah berhasil membayar</p>
                  </div>
                )}
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                <button
                  onClick={() => setShowPaymentSelectModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Batal
                </button>
                <button
                  disabled={selectedPaymentMethod === 'cash' && (!cashReceived || parseFloat(cashReceived) < total)}
                  onClick={handleCheckout}
                  className="flex-[2] bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 disabled:bg-gray-300 disabled:dark:bg-gray-700 text-white py-2.5 rounded-lg text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-1"
                >
                  <Check size={16} />
                  <span>Selesaikan Order</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Success Modal */}
      {showPaymentModal && paymentDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check size={24} className="stroke-[3]" />
            </div>
            <h2 className="text-lg font-bold text-center mb-0.5 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Pembayaran Berhasil</h2>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 text-center mb-4">Order ID: #${paymentDetails.orderId}</p>
            
            <div className="bg-gray-50 dark:bg-[#252525] p-4 rounded-xl text-[10px] space-y-2 mb-5 font-mono text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-800">
              <div className="flex justify-between">
                <span>Waktu</span>
                <span>{paymentDetails.date}</span>
              </div>
              <div className="flex justify-between">
                <span>Layanan</span>
                <span className="font-bold text-gray-800 dark:text-gray-100 uppercase">{paymentDetails.orderType === 'dine-in' ? 'Dine-in' : 'Takeaway'}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir</span>
                <span>{paymentDetails.kasirName}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-dashed border-gray-200 dark:border-gray-700">
                <span>Metode</span>
                <span className="font-bold uppercase text-gray-800 dark:text-gray-100">{paymentDetails.paymentMethod}</span>
              </div>
              <div className="space-y-1 py-1">
                {paymentDetails.items.map((i, index) => (
                  <div key={index} className="flex justify-between text-[9px]">
                    <span>{i.quantity}x {i.name}</span>
                    <span>{formatIDR(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t pt-1.5 border-dashed border-gray-200 dark:border-gray-700">
                <span>Subtotal</span>
                <span>{formatIDR(paymentDetails.subtotal)}</span>
              </div>
              {paymentDetails.tax > 0 && (
                <div className="flex justify-between">
                  <span>Pajak (10%)</span>
                  <span>{formatIDR(paymentDetails.tax)}</span>
                </div>
              )}
              {paymentDetails.discount > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Diskon</span>
                  <span>-{formatIDR(paymentDetails.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-xs text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-gray-700">
                <span>Total Bayar</span>
                <span>{formatIDR(paymentDetails.total)}</span>
              </div>
              {paymentDetails.paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between text-gray-400">
                    <span>Uang Diterima</span>
                    <span>{formatIDR(paymentDetails.cashReceived)}</span>
                  </div>
                  <div className="flex justify-between text-green-500 font-bold">
                    <span>Kembalian</span>
                    <span>{formatIDR(paymentDetails.cashChange)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button 
                className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-bold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition text-gray-600 dark:text-gray-400"
                onClick={handleCetakStruk}
              >
                Cetak Struk
              </button>
              <button 
                className="flex-1 py-2.5 bg-black hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white rounded-lg font-bold text-xs shadow-md transition"
                onClick={() => setShowPaymentModal(false)}
              >
                Order Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
