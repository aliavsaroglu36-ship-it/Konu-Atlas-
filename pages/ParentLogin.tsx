
import React, { useState } from 'react';
import { Parent, Role } from '../types';
import { verifyPassword } from '../utils/auth';
import SharedLayout from '../components/SharedLayout';

interface ParentLoginProps {
  onBack: () => void;
  onLogin: (user: Parent, role: Role) => void;
  parents: Parent[];
}

const ParentLogin: React.FC<ParentLoginProps> = ({ onBack, onLogin, parents }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parent = parents.find(p => p.username === username);
    if (parent && verifyPassword(password, parent.passwordHash)) {
      onLogin(parent, Role.PARENT);
    } else {
      setError('Geçersiz kullanıcı adı veya şifre.');
    }
  };

  return (
    <SharedLayout onBack={onBack} title="Veli Girişi">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-800 mb-2 text-center tracking-tight">Veli Girişi</h2>
          <p className="text-slate-400 text-center mb-8 text-sm">Öğrencinizin gelişim atlasını takip edin.</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Kullanıcı Adı</label>
              <input 
                type="text" required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="veli_adi"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre</label>
              <input 
                type="password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="••••••••"
              />
            </div>
            
            {error && (
              <div className="p-4 bg-rose-50 rounded-xl text-rose-600 text-sm font-medium border border-rose-100">
                {error}
              </div>
            )}
            
            <button 
              type="submit"
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-blue-200"
            >
              Giriş Yap
            </button>
          </form>
        </div>
      </div>
    </SharedLayout>
  );
};

export default ParentLogin;
