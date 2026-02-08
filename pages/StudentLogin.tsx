
import React, { useState } from 'react';
import { Student, Role } from '../types';
import { verifyPassword } from '../utils/auth';
import SharedLayout from '../components/SharedLayout';

interface StudentLoginProps {
  onBack: () => void;
  onLogin: (user: Student, role: Role) => void;
  students: Student[];
}

const StudentLogin: React.FC<StudentLoginProps> = ({ onBack, onLogin, students }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000 / 60);
      setError(`Çok fazla deneme! Lütfen ${remaining} dakika sonra tekrar deneyin.`);
      return;
    }

    const student = students.find(s => s.username === username);
    
    if (student && verifyPassword(password, student.passwordHash)) {
      if (!student.isActive) {
        setError('Hesabınız dondurulmuş. Lütfen yönetici ile iletişime geçin.');
        return;
      }
      onLogin(student, Role.STUDENT);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 5) {
        setLockoutUntil(Date.now() + 5 * 60 * 1000); 
        setError('5 hatalı deneme! Hesabınız 5 dakika süreyle kilitlendi.');
      } else {
        setError('Geçersiz kullanıcı adı veya şifre.');
      }
    }
  };

  return (
    <SharedLayout onBack={onBack} title="Öğrenci Girişi">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-800 mb-2 text-center tracking-tight">Öğrenci Girişi</h2>
          <p className="text-slate-400 text-center mb-8 text-sm">Atlasına erişmek için bilgilerini kullan.</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Kullanıcı Adı</label>
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="kullanici_adi"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-black"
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
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-indigo-200"
            >
              Giriş Yap
            </button>
            
            <p className="text-center text-xs text-slate-400">
              Uzm. Psk. Dan. Ali AVŞAROĞLU sistemi
            </p>
          </form>
        </div>
      </div>
    </SharedLayout>
  );
};

export default StudentLogin;
