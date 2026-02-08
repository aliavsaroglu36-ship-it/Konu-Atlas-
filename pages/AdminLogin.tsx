
import React, { useState } from 'react';
import { Admin, Role } from '../types';
import SharedLayout from '../components/SharedLayout';

interface AdminLoginProps {
  onBack: () => void;
  onLogin: (user: Admin, role: Role) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onBack, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username === 'AliAvs' && password === '582546Ali') {
      const admin: Admin = {
        id: 'admin-1',
        username: 'AliAvs',
        passwordHash: 'dummy',
        fullName: 'Ali Avşaroğlu'
      };
      onLogin(admin, Role.ADMIN);
    } else {
      setError('Geçersiz yönetici kimlik bilgileri.');
    }
  };

  return (
    <SharedLayout onBack={onBack} title="Yönetici Paneli Girişi">
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 border-t-8 border-slate-900">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-slate-900 italic uppercase">Hoş Geldiniz Ali Bey</h2>
            <p className="text-slate-500 mt-2 text-sm font-bold tracking-tight uppercase">Yönetici Girişi</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Kullanıcı Adı</label>
              <input 
                type="text" required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-slate-900 focus:bg-white transition-all outline-none font-bold text-slate-900"
                placeholder="AliAvs"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Şifre</label>
              <input 
                type="password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-slate-900 focus:bg-white transition-all outline-none font-bold text-slate-900"
                placeholder="••••••••"
              />
            </div>
            
            {error && <p className="text-rose-600 text-sm font-black bg-rose-50 p-4 rounded-xl border border-rose-100">{error}</p>}
            
            <button 
              type="submit"
              className="w-full py-4 bg-slate-900 hover:bg-black text-white font-black rounded-2xl transition-all shadow-lg hover:shadow-slate-200 uppercase tracking-widest"
            >
              Giriş Yap
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-xs text-slate-300 font-black uppercase tracking-[0.3em]">Academic Atlas Ecosystem</p>
          </div>
        </div>
      </div>
    </SharedLayout>
  );
};

export default AdminLogin;
