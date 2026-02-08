
import React, { useState } from 'react';
import { Parent } from '../types';
import { hashPassword, generateId } from '../utils/auth';
import SharedLayout from '../components/SharedLayout';

interface ParentRegisterProps {
  onBack: () => void;
  onRegister: (parent: Parent) => Promise<{success: boolean, error?: string}>;
  parents: Parent[];
}

const ParentRegister: React.FC<ParentRegisterProps> = ({ onBack, onRegister, parents }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    phone: '',
    password: '',
    passwordConfirm: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');

    if (!formData.fullName || !formData.username || !formData.phone || !formData.password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    if (parents.some(p => p.username.toLowerCase() === formData.username.toLowerCase())) {
      setError('Bu kullanıcı adı zaten alınmış.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (formData.password !== formData.passwordConfirm) {
      setError('Şifreler eşleşmiyor.');
      return;
    }

    setIsSubmitting(true);

    const newParent: Parent = {
      id: generateId(),
      fullName: formData.fullName,
      username: formData.username,
      phone: formData.phone,
      passwordHash: hashPassword(formData.password),
      linkedStudentId: null,
      createdAt: new Date().toISOString(),
    };

    const result = await onRegister(newParent);
    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => onBack(), 2000);
    } else {
      setError(`Kayıt Hatası: ${result.error || 'Bilinmeyen bir hata oluştu.'}`);
    }
    
    setIsSubmitting(false);
  };

  if (isSuccess) {
    return (
      <SharedLayout onBack={onBack} title="Başarılı!">
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="bg-white p-16 rounded-[3rem] shadow-2xl border-4 border-cyan-50 max-w-md w-full animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl shadow-inner">👤</div>
            <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter leading-none mb-4">Hoş Geldiniz!</h2>
            <p className="text-slate-500 font-bold mb-8">Veli kaydınız başarıyla oluşturuldu. Giriş ekranına yönlendiriliyorsun...</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
               <div className="bg-cyan-500 h-full animate-progress-fast"></div>
            </div>
          </div>
        </div>
      </SharedLayout>
    );
  }

  return (
    <SharedLayout onBack={onBack} title="Yeni Veli Kaydı">
      <div className="flex-1 py-12 px-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Veli Kayıt Formu</h2>
            <p className="text-slate-400 mt-2">Uzm. Psk. Dan. Ali AVŞAROĞLU yönetimindeki sisteme hoş geldiniz.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tam Ad Soyad</label>
              <input 
                type="text" required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-cyan-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="Örn: Ayşe Yılmaz"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Kullanıcı Adı</label>
              <input 
                type="text" required
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-cyan-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="veli_ayse"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Telefon Numarası</label>
              <input 
                type="tel" required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-cyan-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="05xx xxx xx xx"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre</label>
              <input 
                type="password" required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-cyan-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre Tekrar</label>
              <input 
                type="password" required
                value={formData.passwordConfirm}
                onChange={(e) => setFormData({...formData, passwordConfirm: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-cyan-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-rose-500 text-sm font-semibold p-3 bg-rose-50 rounded-xl border border-rose-100">{error}</p>}
            
            <button 
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 text-white font-bold rounded-2xl transition-all shadow-xl ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-cyan-600 hover:bg-cyan-700 hover:shadow-cyan-100'}`}
            >
              {isSubmitting ? 'Kaydediliyor...' : 'Kaydı Tamamla'}
            </button>
          </form>
        </div>
      </div>
    </SharedLayout>
  );
};

export default ParentRegister;
