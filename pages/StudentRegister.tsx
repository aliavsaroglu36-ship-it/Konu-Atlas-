
import React, { useState } from 'react';
import { Student } from '../types';
import { hashPassword, generateId } from '../utils/auth';
import SharedLayout from '../components/SharedLayout';

interface StudentRegisterProps {
  onBack: () => void;
  onRegister: (student: Student) => Promise<{success: boolean, error?: string}>;
  students: Student[];
}

const StudentRegister: React.FC<StudentRegisterProps> = ({ onBack, onRegister, students }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    phone: '',
    password: '',
    passwordConfirm: '',
    grade: '1',
    section: 'A',
    school: '',
    parentPhone: '',
    parentEmail: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const gradeOptions = [...Array.from({length: 12}, (_, i) => (i + 1).toString()), 'Mezun'];
  const sectionOptions = ['A', 'B', 'C', 'D', 'Eşit Ağırlık', 'Sayısal', 'Sözel', 'MSÜ'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    
    if (!formData.fullName || !formData.username || !formData.phone || !formData.password) {
      setError('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    if (students.some(s => s.username.toLowerCase() === formData.username.toLowerCase())) {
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

    const newStudent: Student = {
      id: generateId(), 
      fullName: formData.fullName,
      username: formData.username,
      phone: formData.phone,
      passwordHash: hashPassword(formData.password),
      grade: formData.grade,
      section: formData.section,
      school: formData.school,
      parentPhone: formData.parentPhone,
      parentEmail: formData.parentEmail,
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    const result = await onRegister(newStudent);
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
          <div className="bg-white p-16 rounded-[3rem] shadow-2xl border-4 border-emerald-50 max-w-md w-full animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl shadow-inner">✓</div>
            <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter leading-none mb-4">Hoş Geldin!</h2>
            <p className="text-slate-500 font-bold mb-8">Hesabın başarıyla oluşturuldu. Giriş ekranına yönlendiriliyorsun...</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
               <div className="bg-emerald-500 h-full animate-progress-fast"></div>
            </div>
          </div>
        </div>
      </SharedLayout>
    );
  }

  return (
    <SharedLayout onBack={onBack} title="Yeni Kayıt">
      <div className="flex-1 py-12 px-6 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-10 border border-slate-100">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Konu Atlası'na Katıl</h2>
            <p className="text-slate-400 mt-2">Uzm. Psk. Dan. Ali AVŞAROĞLU rehberliğinde başarıya adım at.</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Ad Soyad</label>
              <input 
                type="text" required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="Örn: Mehmet Öz"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Kullanıcı Adı</label>
              <input 
                type="text" required
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="mehmet_01"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">İletişim Numarası</label>
              <input 
                type="tel" required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="05xx xxx xx xx"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Sınıf</label>
              <select 
                value={formData.grade}
                onChange={(e) => setFormData({...formData, grade: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none appearance-none font-bold text-black"
              >
                {gradeOptions.map(n => <option key={n} value={n}>{n === 'Mezun' ? 'Mezun' : n + '. Sınıf'}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şube / Alan</label>
              <select 
                value={formData.section}
                onChange={(e) => setFormData({...formData, section: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none appearance-none font-bold text-black"
              >
                {sectionOptions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre</label>
              <input 
                type="password" required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Şifre Tekrar</label>
              <input 
                type="password" required
                value={formData.passwordConfirm}
                onChange={(e) => setFormData({...formData, passwordConfirm: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium text-black"
                placeholder="••••••••"
              />
            </div>

            <div className="md:col-span-2">
              {error && <p className="text-rose-500 text-sm font-semibold mb-6 p-4 bg-rose-50 rounded-xl border border-rose-100">{error}</p>}
              <button 
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-4 text-white font-bold rounded-2xl transition-all shadow-xl ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-100'}`}
              >
                {isSubmitting ? 'Kaydediliyor...' : 'Hesap Oluştur'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </SharedLayout>
  );
};

export default StudentRegister;
