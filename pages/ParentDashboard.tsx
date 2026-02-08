
import React, { useState } from 'react';
import { Parent, Student, Homework, ExamResult, ExamType } from '../types';
import SharedLayout from '../components/SharedLayout';
import HomeworkViewer from '../components/HomeworkViewer';

interface ParentDashboardProps {
  parent: Parent;
  students: Student[];
  homeworks: Homework[];
  examResults: ExamResult[];
  onLogout: () => void;
  onUpdateParent: (parent: Parent) => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ parent, students, homeworks, examResults, onLogout }) => {
  const linkedStudent = parent.linkedStudentId ? students.find(s => s.id === parent.linkedStudentId) : null;
  const [selectedHomeworkId, setSelectedHomeworkId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'homeworks' | 'exams'>('homeworks');

  const studentHomeworks = linkedStudent 
    ? [...homeworks].filter(h => h.studentId === linkedStudent.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  const studentExamResults = linkedStudent
    ? [...examResults].filter(e => e.studentId === linkedStudent.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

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
    <SharedLayout onBack={onLogout} title="Veli Paneli">
      <div className="max-w-6xl mx-auto w-full py-10 px-6 flex-1">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Hoş Geldiniz, Sn. {parent.fullName}</h1>
            <p className="text-orange-600 font-black text-[10px] mt-2 uppercase tracking-[0.3em] bg-orange-50 inline-block px-4 py-1 rounded-lg border border-orange-100">Veli Bilgi Sistemi</p>
          </div>
          <button onClick={onLogout} className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-black border border-slate-200 shadow-sm hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest">ÇIKIŞ YAP</button>
        </div>

        {!linkedStudent ? (
          <div className="bg-white rounded-[2.5rem] shadow-xl p-20 text-center border-t-8 border-orange-500 relative overflow-hidden">
            <h2 className="text-3xl font-black mb-6 uppercase tracking-tighter italic text-slate-900">Hesap Eşleşmesi Bekleniyor</h2>
            <p className="text-slate-500 font-bold max-w-md mx-auto leading-relaxed text-lg">
              Henüz bir öğrenci kaydı ile eşleştirilmediniz. Lütfen danışmanınızla iletişime geçin.
            </p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in">
            <div className="bg-white rounded-[2rem] p-8 border-2 border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 relative group hover:border-blue-200 transition-all">
              <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
              <div className="w-24 h-24 rounded-3xl bg-slate-50 text-slate-900 border-2 border-slate-100 flex items-center justify-center text-4xl font-black italic shadow-inner">
                 {linkedStudent.fullName.charAt(0)}
              </div>
              <div className="text-center md:text-left flex-1">
                 <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic leading-none mb-1">{linkedStudent.fullName}</h3>
                 <p className="text-blue-600 font-black uppercase text-[10px] tracking-widest mb-6">{linkedStudent.grade}. Sınıf / {linkedStudent.section}</p>
                 <div className="flex justify-center md:justify-start bg-slate-100 p-1 rounded-xl w-fit">
                    <button onClick={() => setActiveTab('homeworks')} className={`px-5 py-2 rounded-lg font-black text-[9px] uppercase tracking-widest transition-all ${activeTab === 'homeworks' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Program Takibi</button>
                    <button onClick={() => setActiveTab('exams')} className={`px-5 py-2 rounded-lg font-black text-[9px] uppercase tracking-widest transition-all ${activeTab === 'exams' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Deneme Sonuçları</button>
                 </div>
              </div>
            </div>

            {linkedStudent.noteFromAdmin && (
              <div className="bg-orange-50 rounded-[2rem] p-8 border-2 border-orange-100 shadow-sm relative">
                <h3 className="text-[9px] font-black text-slate-900 uppercase tracking-widest mb-4 border-b border-orange-200 pb-2 italic">Danışman Değerlendirmesi</h3>
                <p className="text-slate-900 font-bold italic text-xl leading-relaxed">"{linkedStudent.noteFromAdmin}"</p>
              </div>
            )}

            {activeTab === 'homeworks' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                 {studentHomeworks.length === 0 ? (
                   <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border-4 border-dashed border-slate-100"><p className="text-slate-300 font-black uppercase tracking-widest italic">Kayıt bulunamadı</p></div>
                 ) : studentHomeworks.map(hw => (
                   <button key={hw.id} onClick={() => setSelectedHomeworkId(hw.id)} className="p-8 bg-white rounded-[2rem] border-2 border-slate-100 hover:border-orange-500 hover:shadow-xl transition-all text-left group">
                      <p className="text-[9px] font-black text-blue-600 uppercase mb-2">{new Date(hw.createdAt).toLocaleDateString('tr-TR')}</p>
                      <p className="font-black text-slate-900 uppercase text-lg tracking-tighter italic leading-none mb-8 group-hover:text-orange-600">Haftalık Rapor</p>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Raporu Gör</span>
                        <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all shadow-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </div>
                      </div>
                   </button>
                 ))}
              </div>
            ) : (
              <div className="space-y-4">
                 {studentExamResults.length === 0 ? (
                   <div className="py-20 text-center bg-white rounded-[2rem] border-4 border-dashed border-slate-100"><p className="text-slate-300 font-black uppercase tracking-widest italic">Deneme sonucu yüklenmemiş</p></div>
                 ) : studentExamResults.map(er => (
                   <div key={er.id} className="p-6 bg-white rounded-[2rem] border-2 border-slate-100 flex flex-col md:flex-row items-center gap-6 shadow-sm hover:border-emerald-400 transition-all">
                      <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black ${er.examType === ExamType.TYT ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                         <span className="text-[8px] opacity-50 tracking-widest">TÜR</span>
                         <span className="text-lg leading-none">{er.examType}</span>
                      </div>
                      <div className="flex-1 text-center md:text-left">
                         <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-0.5">{new Date(er.date).toLocaleDateString('tr-TR')}</p>
                         <p className="text-lg font-black text-slate-900 uppercase italic tracking-tighter leading-none">{er.examName}</p>
                      </div>
                      <div className="grid grid-cols-4 gap-6 px-6 border-x border-slate-100">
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
                      <div className="text-right min-w-[70px]">
                         <p className="text-[9px] font-black text-emerald-600 uppercase leading-none">Net</p>
                         <p className="text-3xl font-black text-emerald-600 italic tracking-tighter leading-none mt-1">{sr(er.totalNet)}</p>
                      </div>
                   </div>
                 ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedHomework && linkedStudent && (
        <div className="fixed inset-0 bg-slate-900/98 backdrop-blur-3xl z-[200]">
          <HomeworkViewer homework={selectedHomework} student={linkedStudent} onClose={() => setSelectedHomeworkId(null)} />
        </div>
      )}
    </SharedLayout>
  );
};

export default ParentDashboard;
