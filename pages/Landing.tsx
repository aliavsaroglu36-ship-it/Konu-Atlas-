
import React from 'react';

interface LandingProps {
  onNavigate: (page: string) => void;
}

const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-white">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border-4 border-blue-50">
        <div className="bg-blue-600 p-12 text-white relative">
          <div className="absolute top-4 right-4 opacity-10">
            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
          </div>
          <h1 className="text-4xl font-black mb-1 tracking-tight uppercase italic">Konu Atlası</h1>
          <p className="text-blue-100 font-bold text-sm uppercase tracking-widest">Öğrenci Yönetim Sistemi</p>
          <div className="mt-6 pt-6 border-t border-blue-400/50 text-left">
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Geliştiren</p>
            <p className="text-base font-black text-white uppercase">Uzm. Psk. Dan. Ali AVŞAROĞLU</p>
          </div>
        </div>
        
        <div className="p-10 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={() => onNavigate('student_login')}
              className="w-full py-5 px-6 bg-blue-50 hover:bg-blue-100 text-blue-900 font-black rounded-2xl transition-all duration-300 border-2 border-blue-100 flex items-center justify-between group shadow-sm"
            >
              <span className="text-slate-900">Öğrenci Girişi</span>
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </button>

            <button 
              onClick={() => onNavigate('parent_login')}
              className="w-full py-5 px-6 bg-orange-50 hover:bg-orange-100 text-orange-900 font-black rounded-2xl transition-all duration-300 border-2 border-orange-100 flex items-center justify-between group shadow-sm"
            >
              <span className="text-slate-900">Veli Girişi</span>
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => onNavigate('student_register')}
              className="w-full py-4 px-4 bg-white hover:bg-slate-50 text-slate-900 font-black rounded-2xl transition-all border-2 border-slate-100 text-xs uppercase tracking-tighter"
            >
              Öğrenci Kayıt
            </button>
            <button 
              onClick={() => onNavigate('parent_register')}
              className="w-full py-4 px-4 bg-white hover:bg-slate-50 text-slate-900 font-black rounded-2xl transition-all border-2 border-slate-100 text-xs uppercase tracking-tighter"
            >
              Veli Kayıt
            </button>
          </div>

          <div className="pt-8 border-t border-slate-100">
            <button 
              onClick={() => onNavigate('admin_login')}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-black text-white font-black rounded-2xl transition-all flex items-center justify-between group shadow-xl"
            >
              <span className="text-xs uppercase tracking-widest">Yönetici Paneli</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-10 text-slate-900 text-[11px] font-black uppercase tracking-[0.4em] opacity-30 italic">Academic Atlas © 2026</p>
    </div>
  );
};

export default Landing;
