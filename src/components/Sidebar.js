"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Package, Sparkles, BarChart2, Sun, Moon, Coffee, LogOut, Users as UsersIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState('light');
  const { user, logout, isOwner } = useAuth();

  useEffect(() => {
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem('muka_theme') || 'light';
    } catch (e) {
      console.warn('localStorage is not available:', e);
    }
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      localStorage.setItem('muka_theme', newTheme);
    } catch (e) {
      console.warn('localStorage could not save theme:', e);
    }
    if (newTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.classList.remove('dark');
    }
  };

  const allNavItems = [
    { href: '/', icon: ShoppingCart, label: 'POS', roles: ['owner', 'kasir'] },
    { href: '/atmosphere', icon: Sparkles, label: 'Atmosphere', roles: ['owner'] },
    { href: '/products', icon: Coffee, label: 'Produk', roles: ['owner'] },
    { href: '/users', icon: UsersIcon, label: 'User & PIN', roles: ['owner'] },
    { href: '/inventory', icon: Package, label: 'Inventory', roles: ['owner'] },
    { href: '/report', icon: BarChart2, label: 'Rekap Data', roles: ['owner'] },
  ];

  // Filter nav items based on user role
  const navItems = allNavItems.filter(item => item.roles.includes(user?.role));

  return (
    <nav className="w-20 bg-white border-r border-gray-200 flex flex-col items-center py-6 justify-between h-screen fixed left-0 top-0 z-50 transition-colors duration-300 dark:bg-gray-900 dark:border-gray-800">
      <ul className="flex flex-col gap-6 w-full px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <li key={item.href} className="w-full">
              <Link href={item.href}>
                <div className={`flex justify-center p-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-black text-white dark:bg-white dark:text-black shadow-md' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300'}`} title={item.label}>
                  <Icon size={24} />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-4 px-4 w-full">
        {/* User indicator */}
        {user && (
          <div className="flex justify-center" title={`${user.name} (${user.role})`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              isOwner 
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }`}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
        <button 
          onClick={toggleTheme}
          className="flex justify-center p-3 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 transition-all duration-300 cursor-pointer"
          title="Toggle Dark Mode"
        >
          {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
        </button>
        <button 
          onClick={logout}
          className="flex justify-center p-3 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-all duration-300 cursor-pointer"
          title="Logout"
        >
          <LogOut size={24} />
        </button>
      </div>
    </nav>
  );
}
