
import React from 'react';

interface SharedLayoutProps {
  children: React.ReactNode;
  onBack: () => void;
  title: string;
}

const SharedLayout: React.FC<SharedLayoutProps> = ({ children, onBack, title }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* İnce ve Modern Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-[100] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-black transition-all group"
          >
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition-all shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M15 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="text-[10px] uppercase tracking-widest hidden sm:block">Geri Dön</span>
          </button>
          
          <div className="flex flex-col items-center">
            <h1 className="text-base font-black text-slate-900 tracking-tighter uppercase italic leading-none">{title}</h1>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1 h-1 bg-emerald-500 rounded-full live-indicator"></span>
              <p className="text-[7px] text-blue-500 font-black tracking-[0.2em] uppercase">Sistem Aktif</p>
            </div>
          </div>
          
          <div className="min-w-[80px] flex justify-end">
             <div className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200 hidden md:block">
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none">v5.2 Stable</span>
             </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      
      <footer className="py-4 text-center border-t border-slate-100 bg-white">
        <p className="text-[8px] text-slate-900 font-black uppercase tracking-[0.4em] opacity-20 italic">Uzm. Psk. Dan. Ali AVŞAROĞLU © 2026</p>
      </footer>
    </div>
  );
};

export default SharedLayout;
