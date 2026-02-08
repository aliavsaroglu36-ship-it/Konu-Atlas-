
import React, { useState } from 'react';
import { Student, Homework, Role, ExamResult, ExamType } from '../types';
import SharedLayout from '../components/SharedLayout';
import HomeworkViewer from '../components/HomeworkViewer';

interface StudentDashboardProps {
  student: Student;
  homeworks: Homework[];
  examResults: ExamResult[];
  onLogout: () => void;
  onUpdate: (student: Student) => void;
  onUpdateHomework?: (hw: Homework) => Promise<{success: boolean, error?: string}>;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ student, homeworks, examResults, onLogout, onUpdateHomework }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'homeworks' | 'exams'>('homeworks');
  const [selectedHomeworkId, setSelectedHomeworkId] = useState<string | null>(null);

  const sortedHomeworks = [...homeworks].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const selectedHomework = homeworks.find(h => h.id === selectedHomeworkId);

  const renderSubject = (score: any, label: string, color: string) => {
    if (!score) return <div className="text-center opacity-30 italic text-[10px]">Veri Yok</div>;
    return (
      <div className="text-center">
        <p className={`text-[8px] font-black ${color} uppercase mb-1`}>{label}</p>
        <div className="flex flex-col gap-0.5">
          <div className="flex justify-center gap-1 text-[9px] font-bold opacity-60">
            <span className="text-emerald-600">{score.d}D</span>
            <span className="text-rose-600">{score.y}Y</span>
          </div>
          <p className="font-black text-slate-900 text-sm">{score.n}</p>
        </div>
      </div>
    );
  };

  const sr = (val: any) => {
    if (val === null || val === undefined) return "0";
    if (typeof val === 'object' && val.n !== undefined) return String(val.n);
    if (typeof val === 'object') return "0";
    return String(val);
  };

  return (
    <SharedLayout onBack={onLogout} title="Öğrenci Paneli">
      <div className="max-w-6xl mx-auto w-full py-10 px-6 flex-1">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Merhaba, {student.fullName}</h1>
            <p className="text-blue-600 font-black text-[10px] mt-2 uppercase tracking-[0.3em] bg-blue-50 inline-block px-3 py-1 rounded-lg border border-blue-100">Öğrenci Atlası</p>
          </div>
          <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-200 flex-wrap gap-1">
            <button onClick={() => setActiveTab('homeworks')} className={`px-5 py-2.5 rounded-xl font-black transition-all text-[10px] uppercase tracking-widest ${activeTab === 'homeworks' ? 'bg-orange-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Programlar ({homeworks.length})</button>
            <button onClick={() => setActiveTab('exams')} className={`px-5 py-2.5 rounded-xl font-black transition-all text-[10px] uppercase tracking-widest ${activeTab === 'exams' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Denemeler ({examResults.length})</button>
            <button onClick={() => setActiveTab('profile')} className={`px-5 py-2.5 rounded-xl font-black transition-all text-[10px] uppercase tracking-widest ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Profilim</button>
          </div>
        </div>

        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
             <div className="lg:col-span-2 bg-white rounded-[2rem] p-10 border-2 border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-blue-600 group-hover:w-3 transition-all"></div>
                <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tighter italic border-b border-slate-50 pb-3">Profil Detayları</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Ad Soyad</label>
                    <p className="text-slate-900 font-black text-2xl tracking-tight">{student.fullName}</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Kullanıcı Adı</label>
                    <p className="text-blue-600 font-black text-2xl tracking-tighter italic">@{student.username}</p>
                  </div>
                </div>
             </div>
             <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-xl flex flex-col justify-between border border-white/5">
                <div className="space-y-6">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-orange-400">Akademik Durum</h3>
                  <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                      <span className="text-white/40 text-[9px] font-black uppercase tracking-widest block mb-1">Sınıf</span>
                      <span className="font-black text-2xl text-blue-400 uppercase">{student.grade}. Sınıf</span>
                    </div>
                    <div className="border-b border-white/10 pb-3">
                      <span className="text-white/40 text-[9px] font-black uppercase tracking-widest block mb-1">Şube</span>
                      <span className="font-black text-2xl text-orange-400 uppercase">{student.section}</span>
                    </div>
                  </div>
                </div>
                <button onClick={onLogout} className="mt-8 w-full py-4 bg-white/5 hover:bg-red-500 hover:text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border border-white/10">Oturumu Kapat</button>
             </div>
          </div>
        )}

        {activeTab === 'homeworks' && (
          <div className="space-y-8 animate-in fade-in">
            {student.noteFromAdmin && (
              <div className="bg-orange-50 rounded-[2rem] p-8 border-2 border-orange-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 13.1216 16 12.017 16H9.01703V14H12.017C14.2262 14 16.017 15.7909 16.017 18V21H14.017ZM10.017 21V18C10.017 16.8954 9.1216 16 8.01703 16H5.01703V14H8.01703C10.2262 14 12.017 15.7909 12.017 18V21H10.017ZM12.017 2C15.3307 2 18.017 4.68629 18.017 8C18.017 11.3137 15.3307 14 12.017 14C8.70332 14 6.01703 11.3137 6.01703 8C6.01703 4.68629 8.70332 2 12.017 2ZM12.017 4C9.80789 4 8.01703 5.79086 8.01703 8C8.01703 10.2091 9.80789 12 12.017 12C14.2262 12 16.017 10.2091 16.017 8C16.017 5.79086 14.2262 4 12.017 4Z"/></svg>
                </div>
                <h3 className="text-[10px] font-black text-orange-600 uppercase tracking-[0.3em] mb-4 border-b border-orange-200 pb-2 italic">Danışman Değerlendirme Notu</h3>
                <p className="text-slate-900 font-bold italic text-xl leading-relaxed relative z-10">
                  "{student.noteFromAdmin}"
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {sortedHomeworks.length === 0 ? (
                <div className="col-span-full py-32 text-center bg-white rounded-[2.5rem] border-4 border-dashed border-slate-100">
                    <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-lg italic">Henüz program eklenmedi</p>
                </div>
              ) : sortedHomeworks.map(hw => (
                <button 
                  key={hw.id} 
                  onClick={() => setSelectedHomeworkId(hw.id)}
                  className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-sm hover:border-blue-400 hover:shadow-xl transition-all text-left group"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{new Date(hw.createdAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <h3 className="font-black text-slate-900 text-lg mb-1 uppercase tracking-tighter italic group-hover:text-blue-600">Haftalık Rapor</h3>
                  <p className="text-slate-400 text-[8px] font-black uppercase tracking-widest mb-8">{hw.institution}</p>
                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-[10px] font-black text-blue-600 uppercase tracking-widest">
                    <span>İncele</span>
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'exams' && (
          <div className="space-y-6 animate-in fade-in">
             {examResults.length === 0 ? (
                <div className="py-32 text-center bg-white rounded-[2.5rem] border-4 border-dashed border-slate-100">
                   <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-lg italic">Deneme sonucu bulunamadı</p>
                </div>
             ) : examResults.map(er => (
               <div key={er.id} className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-sm hover:border-emerald-400 transition-all flex flex-col md:flex-row items-center gap-8">
                  <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black ${er.examType === ExamType.TYT ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                     <span className="text-[8px] uppercase opacity-50 mb-0.5 tracking-widest">TÜR</span>
                     <span className="text-xl leading-none">{er.examType}</span>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                     <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1">{new Date(er.date).toLocaleDateString('tr-TR')}</p>
                     <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">{er.examName}</h4>
                  </div>
                  <div className="grid grid-cols-4 gap-6 px-8 border-x border-slate-100">
                     {er.examType === ExamType.TYT ? (
                       <>
                         {renderSubject(er.subjects?.türkçe, 'TR', 'text-blue-600')}
                         {renderSubject(er.subjects?.sosyal, 'SOS', 'text-emerald-600')}
                         {renderSubject(er.subjects?.matematik, 'MAT', 'text-rose-600')}
                         {renderSubject(er.subjects?.fen, 'FEN', 'text-orange-600')}
                       </>
                     ) : (
                       <>
                         {renderSubject(er.subjects?.matematik, 'MAT', 'text-rose-600')}
                         {renderSubject(er.subjects?.sos1, 'S-1', 'text-blue-600')}
                         {renderSubject(er.subjects?.sos2, 'S-2', 'text-emerald-600')}
                         {renderSubject(er.subjects?.fen, 'FEN', 'text-orange-600')}
                       </>
                     )}
                  </div>
                  <div className="text-right shrink-0">
                     <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">Toplam Net</p>
                     <p className="text-4xl font-black text-emerald-600 italic tracking-tighter leading-none">{sr(er.totalNet)}</p>
                  </div>
               </div>
             ))}
          </div>
        )}
      </div>

      {selectedHomework && (
        <div className="fixed inset-0 bg-slate-900/98 backdrop-blur-3xl z-[200]">
          <HomeworkViewer homework={selectedHomework} student={student} onClose={() => setSelectedHomeworkId(null)} role={Role.STUDENT} onUpdateHomework={onUpdateHomework} />
        </div>
      )}
    </SharedLayout>
  );
};

export default StudentDashboard;
