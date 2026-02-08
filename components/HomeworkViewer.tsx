
import React, { useEffect, useState, useRef } from 'react';
import { Homework, Student, Role, HomeworkRow } from '../types';

interface HomeworkViewerProps {
  homework: Homework;
  student: Student;
  onClose?: () => void;
  role?: Role;
  onUpdateHomework?: (hw: Homework) => Promise<{success: boolean, error?: string}>;
}

const DERS_IKONLARI: any = { 
  "Matematik": "📐", "Geometri": "📏", "Fizik": "⚛️", "Kimya": "🧪", 
  "Biyoloji": "🧬", "Türkçe": "📚", "Tarih": "📜", "Coğrafya": "🌍", 
  "Edebiyat": "🖋️", "Türk Dili ve Edebiyatı": "📖", 
  "Din Kültürü ve Ahlak Bilgisi": "🕌", "Felsefe": "🤔", 
  "İngilizce": "🇬🇧", "Almanca": "🇩🇪", "Astronomi ve Uzay Bilimleri": "🪐" 
};

const HomeworkViewer: React.FC<HomeworkViewerProps> = ({ homework, student, onClose, role, onUpdateHomework }) => {
  const [isFitMode, setIsFitMode] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingRowId, setEditingRowId] = useState<number | null>(null);
  const [tempNote, setTempNote] = useState("");
  const pdfRef = useRef<HTMLDivElement>(null);

  const downloadPDF = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    const element = pdfRef.current;
    if (!element) { setIsGenerating(false); return; }
    try {
      const html2pdf = (window as any).html2pdf;
      if (!html2pdf) { alert("PDF Kütüphanesi yüklenemedi."); setIsGenerating(false); return; }
      const originalTransform = element.style.transform;
      element.style.transform = 'none';
      const opt = {
        margin: 0,
        filename: `${student.fullName.replace(/\s+/g, '_')}_Atlas_Raporu.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 3, useCORS: true, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      await html2pdf().set(opt).from(element).save();
      element.style.transform = originalTransform;
    } catch (err) { console.error("PDF Hatası:", err); } finally { setIsGenerating(false); }
  };

  const toggleStatus = async (rowId: number) => {
    if (role !== Role.STUDENT || !onUpdateHomework) return;
    const updatedRows = homework.trackRows.map(r => r.id === rowId ? { ...r, isCompleted: !r.isCompleted } : r);
    await onUpdateHomework({ ...homework, trackRows: updatedRows });
  };

  const saveNote = async (rowId: number) => {
    if (role !== Role.STUDENT || !onUpdateHomework) return;
    const updatedRows = homework.trackRows.map(r => r.id === rowId ? { ...r, studentNote: tempNote } : r);
    const res = await onUpdateHomework({ ...homework, trackRows: updatedRows });
    if (res.success) { setEditingRowId(null); setTempNote(""); }
  };

  // Güvenli render fonksiyonu
  const sr = (val: any) => {
    if (val === null || val === undefined) return "-";
    if (typeof val === 'object') return "-";
    return String(val);
  };

  const trackRows = homework.trackRows || [];
  const densityClass = trackRows.length > 25 ? 'super-compact' : trackRows.length > 15 ? 'compact-layout' : '';

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-slate-900/10 relative overflow-hidden">
      
      {/* SOLA SABİTLENMİŞ GERİ DÖN BUTONU */}
      {onClose && (
        <button 
          onClick={onClose}
          className="fixed top-6 left-6 z-[500] flex items-center gap-3 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl hover:bg-black transition-all active:scale-95 group no-print-ui border border-white/10"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-black text-[10px] uppercase tracking-widest">KAPAT / GERİ DÖN</span>
        </button>
      )}

      {/* SAĞ ÜST KONTROL PANELİ */}
      <div className="fixed top-6 right-6 z-[500] flex items-center gap-3 no-print-ui">
        <button 
          onClick={() => setIsFitMode(!isFitMode)} 
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl border ${isFitMode ? 'bg-orange-500 text-white border-orange-400' : 'bg-white text-slate-900 border-slate-200'}`}
        >
          {isFitMode ? "📏 GERÇEK" : "🖥️ SIĞDIR"}
        </button>

        <button 
          onClick={downloadPDF} 
          disabled={isGenerating}
          className="flex items-center gap-2 bg-blue-600 text-white font-black px-6 py-3 rounded-2xl shadow-2xl uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95 border border-blue-400"
        >
          {isGenerating ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "📥 PDF İNDİR"}
        </button>
      </div>

      <div className={`w-full flex justify-center py-20 px-6 overflow-auto custom-scrollbar h-screen`}>
        <div 
          ref={pdfRef}
          id="pdf-render-area-view" 
          className={`shrink-0 bg-white shadow-2xl origin-top ${densityClass}`}
          style={{ 
            width: '210mm', 
            height: '297mm', 
            padding: '15mm 12mm 10mm 12mm',
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            transform: isFitMode ? 'scale(0.85)' : 'none'
          } as any}
        >
          <div className="flex justify-between items-start border-b-4 border-slate-900 pb-3 mb-4 header-sec">
              <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Konu Atlası <span className="text-blue-600">Report</span></h1>
                  <p className="text-slate-900 font-black uppercase tracking-[0.3em] text-[8px] mt-2 italic">{homework.institution}</p>
              </div>
              <div className="text-right">
                  <p className="font-black text-2xl text-slate-900 tracking-tighter uppercase leading-none">{student.fullName}</p>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Akademik Takip Raporu</p>
                  <p className="text-[9px] text-slate-400 mt-1 font-bold">{new Date(homework.createdAt).toLocaleDateString('tr-TR')}</p>
              </div>
          </div>

          <table className="track-table w-full mb-4 border-collapse border border-slate-200 table-sec">
              <thead>
                  <tr className="bg-slate-50 text-slate-900 font-black uppercase text-[9px]">
                      <th className="p-2 border border-slate-200 text-left w-1/4">BRANŞ / SINAV</th>
                      <th className="p-2 border border-slate-200 text-left w-1/4">KONU</th>
                      <th className="p-2 border border-slate-200 text-left w-2/5">PROGRAM VE NOTLAR</th>
                      <th className="no-print-ui p-2 border border-slate-200 text-center w-20">DURUM</th>
                  </tr>
              </thead>
              <tbody className="text-slate-900 font-bold text-[9.5px] italic">
                {trackRows.length === 0 ? (
                  <tr><td colSpan={4} className="p-16 text-center text-slate-300 italic font-black uppercase tracking-[0.4em]">VERİ YOK</td></tr>
                ) : trackRows.map((r: HomeworkRow) => (
                  <tr key={r.id} className={`border-b border-slate-100 ${r.isCompleted ? 'bg-emerald-50/50' : ''}`}>
                    <td className="p-2 border border-slate-100 leading-tight">
                      <div className="font-black text-[10px]">{DERS_IKON_MAP[r.ders] || "•"} {r.ders}</div>
                      <span className={`badge-${r.exam.toLowerCase()} mt-1`}>{sr(r.exam)}</span>
                    </td>
                    <td className="p-2 border border-slate-100 leading-tight font-black">{sr(r.konu)}</td>
                    <td className="p-2 border border-slate-100 leading-relaxed italic">
                      <div className="opacity-70">{sr(r.kaynak)}</div>
                      {(r.studentNote || editingRowId === r.id) && (
                        <div className="mt-2 p-2 bg-blue-50 rounded-lg border-l-2 border-blue-500 shadow-sm">
                          <p className="text-[7px] font-black uppercase tracking-widest text-blue-600 mb-1">Not:</p>
                          {editingRowId === r.id ? (
                            <div className="flex gap-1">
                              <input type="text" value={tempNote} onChange={e => setTempNote(e.target.value)} className="flex-1 bg-white border border-blue-200 rounded px-2 py-1 text-[8px] outline-none font-bold" autoFocus />
                              <button onClick={() => saveNote(r.id)} className="bg-blue-600 text-white px-2 py-1 rounded text-[7px] font-black uppercase">TAMAM</button>
                            </div>
                          ) : (
                            <div className="flex justify-between items-start group">
                              <p className="text-slate-900 text-[9px] font-black leading-tight">{sr(r.studentNote)}</p>
                              {role === Role.STUDENT && <button onClick={() => { setEditingRowId(r.id); setTempNote(r.studentNote || ""); }} className="no-print-ui text-blue-500 opacity-0 group-hover:opacity-100">✏️</button>}
                            </div>
                          )}
                        </div>
                      )}
                      {role === Role.STUDENT && !r.studentNote && editingRowId !== r.id && <button onClick={() => { setEditingRowId(r.id); setTempNote(""); }} className="no-print-ui mt-1 text-[7px] font-black uppercase text-blue-500 hover:underline">+ NOT EKLE</button>}
                    </td>
                    <td className="no-print-ui p-2 border border-slate-100 text-center">
                      <button 
                        onClick={() => toggleStatus(r.id)}
                        disabled={role !== Role.STUDENT}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs font-black shadow-sm ${r.isCompleted ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-slate-50 text-slate-300 border border-slate-100'}`}
                      >
                        {r.isCompleted ? '✓' : '✕'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
          </table>

          <div className="plan-sec mb-4">
            <table className="plan-table w-full border-collapse border-2 border-slate-900">
                <thead>
                    <tr className="bg-slate-900 text-white font-black text-[8px] uppercase">
                      {['PZT', 'SALI', 'ÇAR', 'PER', 'CUMA', 'CMT', 'PAZ'].map(day => <th key={day} className="p-1 border border-slate-700">{day}</th>)}
                    </tr>
                </thead>
                <tbody>
                    <tr className="text-[9px] font-black text-slate-900 italic">
                      {['pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi', 'pazar'].map(day => (
                        <td key={day} className="p-2 border border-slate-200 text-center align-top bg-slate-50/10 h-10">
                          {sr((homework.weeklyPlan as any)[day])}
                        </td>
                      ))}
                    </tr>
                </tbody>
            </table>
          </div>

          <div className="mt-auto border-t-2 border-slate-900 pt-3 footer-sec">
              {/* Değerlendirme Notu Bölümü (Raporun içinde) */}
              {student.noteFromAdmin && (
                <div className="mb-4 p-3 bg-blue-50/50 rounded-xl border-l-4 border-blue-600 shadow-sm">
                   <h4 className="text-[8px] font-black text-blue-600 uppercase tracking-[0.3em] mb-1 italic">DEĞERLENDİRME NOTU:</h4>
                   <p className="text-[10px] font-black text-slate-900 italic leading-snug">"{student.noteFromAdmin}"</p>
                </div>
              )}

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-inner grid grid-cols-12 gap-4">
                  <div className="col-span-10">
                      <h3 className="text-[9px] font-black text-slate-900 uppercase mb-2 tracking-[0.4em] flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-orange-500 rounded-full"></span> Haftalık Görev Paneli
                      </h3>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                          {(homework.tasks || []).map((t, i) => t && (
                            <div key={i} className="flex items-start gap-1.5 text-[9.5px] text-slate-900 font-black italic leading-tight">
                                <div className="w-2.5 h-2.5 border border-slate-900 rounded-sm mt-0.5 shrink-0 bg-white"></div>
                                <span>{sr(t)}</span>
                            </div>
                          ))}
                      </div>
                  </div>
                  <div className="col-span-2 flex flex-col items-center justify-start gap-2">
                      {(homework.qrs || []).map((q, i) => q && (
                        <div key={i} className="p-1 border border-slate-200 rounded-lg bg-white shadow-sm">
                           <QRCodeViewer text={sr(q)} size={40} />
                        </div>
                      ))}
                  </div>
              </div>
          </div>

          <div className="pt-3 flex justify-between items-end border-t border-slate-100 mt-3 signature-sec">
              <p className="text-[7px] text-slate-300 font-black uppercase tracking-[0.5em] italic opacity-40">Academic Atlas | Ali Avşaroğlu</p>
              <div className="text-right">
                  <div className="w-24 h-0.5 bg-slate-900 mb-1 ml-auto"></div>
                  <p className="text-[7px] text-slate-900 font-black uppercase tracking-[0.4em]">Onay</p>
              </div>
          </div>
        </div>
      </div>

      <style>{`
        #pdf-render-area-view { width: 210mm; height: 297mm; background: white; }
        .track-table th, .track-table td { border: 1px solid #e2e8f0; padding: 4px 6px; }
        .badge-tyt { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; padding: 1px 3px; border-radius: 3px; font-weight: 800; font-size: 6.5pt; display: inline-block; }
        .badge-ayt { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; padding: 1px 3px; border-radius: 3px; font-weight: 800; font-size: 6.5pt; display: inline-block; }
        .compact-layout .track-table td, .compact-layout .track-table th { padding: 3px 5px !important; font-size: 8.5pt !important; }
        .super-compact .track-table td, .super-compact .track-table th { padding: 2px 4px !important; font-size: 7.5pt !important; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};

const DERS_IKON_MAP: any = { "Matematik": "📐", "Geometri": "📏", "Fizik": "⚛️", "Kimya": "🧪", "Biyoloji": "🧬", "Türkçe": "📚", "Tarih": "📜", "Coğrafya": "🌍", "Edebiyat": "🖋️", "Din Kültürü": "🕌", "Felsefe": "🤔", "İngilizce": "🇬🇧" };

const QRCodeViewer: React.FC<{text: string, size?: number}> = ({ text, size = 60 }) => {
  const containerId = `qr-view-${Math.random().toString(36).substr(2, 9)}`;
  useEffect(() => {
    const el = document.getElementById(containerId);
    if(el && (window as any).QRCode) {
      el.innerHTML = '';
      new (window as any).QRCode(el, { text, width: size, height: size, colorDark : "#0f172a", colorLight : "#ffffff", correctLevel : (window as any).QRCode.CorrectLevel.H });
    }
  }, [text, size]);
  return <div id={containerId}></div>;
};

export default HomeworkViewer;
