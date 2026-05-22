"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Lock, Delete, Coffee, AlertCircle, Sun, Moon } from 'lucide-react';

export default function LoginScreen() {
  const { login } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem('muka_theme') || 'light';
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      localStorage.setItem('muka_theme', newTheme);
    } catch (e) {}
    if (newTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.classList.remove('dark');
    }
  };

  const handleNumberPress = (num) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError('');
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const handleSubmit = async () => {
    if (pin.length < 4) {
      setError('PIN minimal 4 digit');
      return;
    }

    setIsLoading(true);
    const result = await login(pin);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || 'PIN salah');
      setPin('');
    }
  };

  // Auto-submit when 4 digits entered
  useEffect(() => {
    if (pin.length === 4) {
      handleSubmit();
    }
  }, [pin]);

  if (!mounted) return null;

  const isDark = theme === 'dark';

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center transition-colors duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950' 
        : 'bg-gradient-to-br from-gray-100 via-white to-gray-100'
    }`}>
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${isDark ? 'white' : 'black'} 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Theme toggle button */}
      <button
        onClick={toggleTheme}
        className={`absolute top-6 right-6 p-3 rounded-xl transition-all duration-300 cursor-pointer ${
          isDark
            ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
            : 'text-gray-400 hover:bg-gray-200 hover:text-gray-700'
        }`}
        title="Toggle Dark Mode"
      >
        {isDark ? <Sun size={22} /> : <Moon size={22} />}
      </button>

      <div className="relative w-full max-w-sm mx-4">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className={`w-20 h-20 mx-auto mb-4 backdrop-blur-sm rounded-2xl flex items-center justify-center border transition-colors duration-300 ${
            isDark 
              ? 'bg-white/10 border-white/10' 
              : 'bg-black/5 border-black/10'
          }`}>
            <Coffee size={36} className={isDark ? 'text-white' : 'text-gray-800'} />
          </div>
          <h1 className={`text-3xl font-bold mb-1 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`} style={{ fontFamily: 'var(--font-playfair)' }}>
            Muka Coffee
          </h1>
          <p className={`text-sm transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Masukkan PIN untuk masuk</p>
        </div>

        {/* PIN Display */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
                i < pin.length
                  ? isDark
                    ? 'border-white bg-white/10 shadow-lg shadow-white/5'
                    : 'border-gray-900 bg-gray-900/10 shadow-lg shadow-black/5'
                  : isDark
                    ? 'border-gray-700 bg-gray-800/50'
                    : 'border-gray-300 bg-gray-100/50'
              }`}
            >
              {i < pin.length && (
                <div className={`w-3 h-3 rounded-full animate-in fade-in zoom-in duration-150 ${isDark ? 'bg-white' : 'bg-gray-900'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-center gap-2 text-red-400 text-sm mb-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <AlertCircle size={14} />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleNumberPress(num.toString())}
              disabled={isLoading}
              className={`h-16 rounded-2xl text-2xl font-bold transition-all duration-150 border active:scale-95 disabled:opacity-50 ${
                isDark
                  ? 'bg-gray-800/80 hover:bg-gray-700 active:bg-gray-600 text-white border-gray-700/50 hover:border-gray-600'
                  : 'bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-900 border-gray-200 hover:border-gray-300 shadow-sm'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className={`h-16 rounded-2xl flex items-center justify-center transition-all duration-150 border active:scale-95 disabled:opacity-50 ${
              isDark
                ? 'bg-gray-800/50 hover:bg-gray-700 active:bg-gray-600 text-gray-400 hover:text-white border-gray-700/50'
                : 'bg-gray-50 hover:bg-gray-100 active:bg-gray-200 text-gray-400 hover:text-gray-700 border-gray-200'
            }`}
          >
            <Delete size={24} />
          </button>
          <button
            onClick={() => handleNumberPress('0')}
            disabled={isLoading}
            className={`h-16 rounded-2xl text-2xl font-bold transition-all duration-150 border active:scale-95 disabled:opacity-50 ${
              isDark
                ? 'bg-gray-800/80 hover:bg-gray-700 active:bg-gray-600 text-white border-gray-700/50 hover:border-gray-600'
                : 'bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-900 border-gray-200 hover:border-gray-300 shadow-sm'
            }`}
          >
            0
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || pin.length < 4}
            className={`h-16 rounded-2xl font-bold flex items-center justify-center transition-all duration-150 active:scale-95 disabled:opacity-30 ${
              isDark
                ? 'bg-white hover:bg-gray-100 active:bg-gray-200 text-black disabled:bg-gray-600 disabled:text-gray-400'
                : 'bg-gray-900 hover:bg-gray-800 active:bg-gray-700 text-white disabled:bg-gray-300 disabled:text-gray-500'
            }`}
          >
            {isLoading ? (
              <div className={`w-6 h-6 border-2 rounded-full animate-spin ${isDark ? 'border-gray-400 border-t-black' : 'border-gray-400 border-t-white'}`} />
            ) : (
              <Lock size={22} />
            )}
          </button>
        </div>

        {/* Footer hint */}
        <p className={`text-center text-xs mt-6 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
          Hubungi owner jika lupa PIN
        </p>
      </div>
    </div>
  );
}
