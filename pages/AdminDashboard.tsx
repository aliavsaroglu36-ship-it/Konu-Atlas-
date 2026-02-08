
import React, { useState, useEffect } from 'react';
import { Student, Admin, Parent, Homework, Role, ExamResult, ExamType, SubjectScore } from '../types';
import SharedLayout from '../components/SharedLayout';
import HomeworkBuilder from '../components/HomeworkBuilder';
import HomeworkViewer from '../components/HomeworkViewer';
import { supabase } from '../lib/supabase';

interface AdminDashboardProps {
  admin: Admin;
  students: Student[];
  parents: Parent[];
  examResults: ExamResult[];
  onLogout: () => void;
  onUpdateStudent: (student: Student) => Promise<{success: boolean, error?: string}>;
  onDeleteStudent: (id: string) => Promise<{success: boolean, error?: string}>;
  onDeleteParent: (id: string) => Promise<{success: boolean, error?: string}>;
  onDeleteHomework: (id: string) => Promise<{success: boolean, error?: string}>;
  onUpdateParent: (parent: Parent) => Promise<{success: boolean, error?: string}>;
  onSaveHomework: (homework: Partial<Homework>) => Promise<{success: boolean, error?: string}>;
  onUpdateHomework?: (hw: Homework) => Promise<{success: boolean, error?: string}>;
  onSaveExamResult: (res: Partial<ExamResult>) => Promise<{success: boolean, error?: string}>;
  onUpdateExamResult: (res: ExamResult) => Promise<{success: boolean, error?: string}>;
  onDeleteExamResult: (id: string) => Promise<{success: boolean, error?: string}>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  admin, students, parents, examResults, onLogout, onUpdateStudent, onDeleteStudent, onDeleteParent, onDeleteHomework,
  onUpdateParent, onSaveHomework, onUpdateHomework, 
  onSaveExamResult, onUpdateExamResult, onDeleteExamResult 
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'parents'>('students');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null);
  const [homeworkStudent, setHomeworkStudent] = useState<Student | null>(null);
  const [examsStudent, setExamsStudent] = useState<Student | null>(null);
  const [editHomework, setEditHomework] = useState<Homework | null>(null);
  const [viewHomework, setViewHomework] = useState<Homework | null>(null);
  const [studentHomeworks, setStudentHomeworks] = useState<Homework[]>([]);
  
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [parentToDelete, setParentToDelete] = useState<Parent | null>(null);
  const [homeworkToDelete, setHomeworkToDelete] = useState<Homework | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Partial<ExamResult> | null>(null);

  const calculateNet = (d: number, y: number) => {
    return Number((d - (y * 0.25)).toFixed(2));
  };

  const updateSubjectScore = (subject: string, type: 'd' | 'y', val: string) => {
    if (!editingExam || !editingExam.subjects) return;
    const value = parseInt(val) || 0;
    const currentSubject = (editingExam.subjects as any)[subject] || { d: 0, y: 0, n: 0 };
    
    const updatedSubject = { ...currentSubject };
    if (type === 'd') updatedSubject.d = value;
    else updatedSubject.y = value;
    
    updatedSubject.n = calculateNet(updatedSubject.d, updatedSubject.y);

    setEditingExam({
      ...editingExam,
      subjects: {
        ...editingExam.subjects,
        [subject]: updatedSubject
      }
    });
  };

  const filteredStudents = students.filter(s => 
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredParents = parents.filter(p => 
    p.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const loadStudentHomeworks = async (studentId: string) => {
    const { data, error } = await supabase
      .from('homeworks')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setStudentHomeworks(data.map(h => ({
        id: h.id,
        studentId: h.student_id,
        title: h.title,
        institution: h.institution,
        trackRows: h.track_rows,
        weeklyPlan: h.weekly_plan,
        tasks: h.tasks,
        qrs: h.qrs,
        createdAt: h.created_at
      })));
    }
  };

  const confirmDeleteHomework = async () => {
    if (!homeworkToDelete) return;
    setIsDeleting(true);
    const res = await onDeleteHomework(homeworkToDelete.id);
    setIsDeleting(false);
    if (res.success) {
      setHomeworkToDelete(null);
      if (homeworkStudent) loadStudentHomeworks(homeworkStudent.id);
    }
  };

  const confirmDeleteStudent = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    try {
      const res = await onDeleteStudent(studentToDelete.id);
      setIsDeleting(false);
      if (res.success) {
        setStudentToDelete(null);
      }
    } catch (err: any) {
      setIsDeleting(false);
      alert(`Hata: ${err.message}`);
    }
  };

  const confirmDeleteParent = async () => {
    if (!parentToDelete) return;
    setIsDeleting(true);
    try {
      const res = await onDeleteParent(parentToDelete.id);
      setIsDeleting(false);
      if (res.success) {
        setParentToDelete(null);
      }
    } catch (err: any) {
      setIsDeleting(false);
      alert(`Hata: ${err.message}`);
    }
  };

  useEffect(() => {
    if (homeworkStudent) {
      loadStudentHomeworks(homeworkStudent.id);
    }
  }, [homeworkStudent]);

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam || !examsStudent || !editingExam.subjects) return;

    const currentSubjects = editingExam.subjects;
    const totalNet = Object.values(currentSubjects).reduce((acc: number, val: any) => acc + (val.n || 0), 0) as number;
    
    const payload: Partial<ExamResult> = {
      ...editingExam,
      studentId: examsStudent.id,
      totalNet: Number(totalNet.toFixed(2))
    };
    
    let res;
    if (payload.id) {
      res = await onUpdateExamResult(payload as ExamResult);
    } else {
      res = await onSaveExamResult(payload);
    }

    if (res.success) {
      setIsExamModalOpen(false);
      setEditingExam(null);
    }
  };

  const sr = (val: any) => {
    if (val === null || val === undefined) return "0";
    if (typeof val === 'object' && val.n !== undefined) return String(val.n);
    if (typeof val === 'object') return "0";
    return String(val);
  };

  const decodePassword = (hash: string): string => {
    try {
      if (!hash) return "-";
      const reversed = hash.split('').reverse().join('');
      const binary = atob(reversed);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch (e) {
      return "Görünemiyor";
    }
  };

  return (
    <SharedLayout onBack={onLogout} title="Yönetici Paneli">
      <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white">
        {/* Sidebar */}
        <div className="w-80 bg-blue-900 text-white p-10 hidden md:flex flex-col shrink-0">
          <div className="mb-16">
            <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none text-center">Atlas Yönetim</h1>
            <p className="text-orange-400 text-[11px] font-black uppercase tracking-[0.3em] mt-4 border-t border-white/10 pt-4 text-center">Panel</p>
          </div>
          <nav className="space-y-4 flex-1">
            <button onClick={() => setActiveTab('students')} className={`w-full text-left px-6 py-5 rounded-[1.5rem] font-black transition-all text-xs uppercase tracking-widest flex items-center gap-3 ${activeTab === 'students' ? 'bg-white text-blue-900 shadow-2xl scale-105' : 'text-blue-200 hover:bg-blue-800'}`}>
              <div className={`w-2 h-2 rounded-full ${activeTab === 'students' ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
              Öğrenci Atlası
            </button>
            <button onClick={() => setActiveTab('parents')} className={`w-full text-left px-6 py-5 rounded-[1.5rem] font-black transition-all text-xs uppercase tracking-widest flex items-center gap-3 ${activeTab === 'parents' ? 'bg-white text-blue-900 shadow-2xl scale-105' : 'text-blue-200 hover:bg-blue-800'}`}>
              <div className={`w-2 h-2 rounded-full ${activeTab === 'parents' ? 'bg-orange-600' : 'bg-blue-400'}`}></div>
              Veli Atlası
            </button>
          </nav>
          <div className="pt-10 border-t border-white/10">
            <button onClick={onLogout} className="w-full py-5 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-xs font-black transition-all uppercase tracking-widest shadow-lg">ÇIKIŞ YAP</button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-24 border-b border-slate-100 flex items-center justify-between px-12">
            <div>
              <div className="flex items-center gap-3">
                {activeTab === 'parents' && (
                  <button onClick={() => setActiveTab('students')} className="text-blue-600 hover:text-blue-800 transition-colors p-1">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                  </button>
                )}
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">{activeTab === 'students' ? 'Öğrenci Listesi' : 'Veli Listesi'}</h2>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Toplam {activeTab === 'students' ? filteredStudents.length : filteredParents.length} Kayıt</p>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ara..." 
                className="w-72 px-6 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner" 
                onChange={e => setSearchTerm(e.target.value)} 
              />
            </div>
          </header>
          
          <main className="flex-1 overflow-auto p-10 bg-slate-50/30">
            <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-900 font-black uppercase tracking-[0.2em] text-[10px] border-b border-slate-100">
                  <tr>
                    <th className="px-10 py-6">Ad Soyad</th>
                    <th className="px-10 py-6">Giriş Bilgileri</th>
                    <th className="px-10 py-6">Sınıf / İletişim</th>
                    <th className="px-10 py-6 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {activeTab === 'students' ? filteredStudents.map(s => (
                    <tr key={s.id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-10 py-8">
                        <p className="font-black text-slate-900 text-base tracking-tight">{s.fullName}</p>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex flex-col gap-1">
                          <p className="text-[11px] text-blue-600 font-black uppercase tracking-widest italic leading-none">@{s.username}</p>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] flex items-center gap-1">
                            Şifre: <span className="text-slate-900 select-all font-mono">{decodePassword(s.passwordHash)}</span>
                          </p>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex flex-col gap-2">
                           <span className="px-4 py-1.5 bg-blue-100 text-blue-900 rounded-xl font-black text-[10px] uppercase tracking-tighter border border-blue-200 w-fit">{s.grade}. Sınıf / {s.section}</span>
                           <span className="text-[11px] font-black text-slate-500 italic flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                              {s.phone || "Telefon Girilmedi"}
                           </span>
                         </div>
                      </td>
                      <td className="px-10 py-8 text-right space-x-2">
                        <button onClick={() => setSelectedStudent(s)} className="text-slate-900 font-black text-[10px] uppercase tracking-widest hover:text-blue-600 transition-colors bg-slate-100 px-4 py-2 rounded-xl">NOTLAR</button>
                        <button onClick={() => setExamsStudent(s)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-black text-[10px] hover:bg-emerald-700 transition-all uppercase tracking-widest shadow-sm">SINAVLAR</button>
                        <button onClick={() => setHomeworkStudent(s)} className="px-4 py-2 bg-orange-500 text-white rounded-xl font-black text-[10px] hover:bg-orange-600 transition-all uppercase tracking-widest shadow-sm">ÖDEVLER</button>
                        <button onClick={() => setStudentToDelete(s)} className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-black text-[10px] hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest shadow-sm border-red-200">SİL</button>
                      </td>
                    </tr>
                  )) : filteredParents.map(p => (
                    <tr key={p.id} className="hover:bg-orange-50/30 transition-colors group">
                      <td className="px-10 py-8">
                        <p className="font-black text-slate-900 text-base tracking-tight">{p.fullName}</p>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex flex-col gap-1">
                          <p className="text-[11px] text-orange-600 font-black uppercase tracking-widest italic leading-none">@{p.username}</p>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] flex items-center gap-1">
                            Şifre: <span className="text-slate-900 select-all font-mono">{decodePassword(p.passwordHash)}</span>
                          </p>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex flex-col gap-2">
                          {p.linkedStudentId ? (
                            <div className="flex items-center gap-2">
                               <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
                               <span className="text-slate-900 font-black text-xs uppercase tracking-tight">{students.find(s => s.id === p.linkedStudentId)?.fullName}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic font-bold text-xs">Bağlı Öğrenci Yok</span>
                          )}
                          <span className="text-[11px] font-black text-slate-500 italic flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                              {p.phone || "Telefon Girilmedi"}
                          </span>
                        </div>
                      </td>
                      <td className="px-10 py-8 text-right space-x-2">
                        <button onClick={() => setSelectedParent(p)} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] hover:bg-blue-700 transition-all uppercase tracking-widest shadow-lg shadow-blue-100">EŞLEŞTİR</button>
                        <button onClick={() => setParentToDelete(p)} className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-black text-[10px] hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest shadow-sm border-red-200">SİL</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        </div>
      </div>

      {/* ÖĞRENCİ SİLME ONAY MODALI */}
      {studentToDelete && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[200] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] p-12 w-full max-w-md border-t-[12px] border-red-600 shadow-2xl animate-in zoom-in duration-200">
             <div className="text-center mb-10">
                <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner border-2 border-red-100">⚠️</div>
                <h3 className="text-3xl font-black uppercase text-slate-900 italic tracking-tighter leading-tight mb-2">Kayıt Silinsin mi?</h3>
                <p className="text-slate-500 font-bold leading-relaxed px-4">
                   <span className="text-red-600 uppercase font-black">{studentToDelete.fullName}</span> isimli öğrenciyi ve ona bağlı tüm ödev/sınav verilerini silmek üzeresiniz.
                </p>
             </div>
             <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDeleteStudent}
                  disabled={isDeleting}
                  className="w-full py-5 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:bg-red-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isDeleting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "EVET, TAMAMEN SİL"}
                </button>
                <button onClick={() => setStudentToDelete(null)} disabled={isDeleting} className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all disabled:opacity-50">VAZGEÇ</button>
             </div>
          </div>
        </div>
      )}

      {/* VELİ SİLME ONAY MODALI */}
      {parentToDelete && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[200] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] p-12 w-full max-w-md border-t-[12px] border-orange-600 shadow-2xl animate-in zoom-in duration-200">
             <div className="text-center mb-10">
                <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner border-2 border-orange-100">👤</div>
                <h3 className="text-3xl font-black uppercase text-slate-900 italic tracking-tighter leading-tight mb-2">Veli Kaydı Silinsin mi?</h3>
                <p className="text-slate-500 font-bold leading-relaxed px-4">
                   <span className="text-orange-600 uppercase font-black">{parentToDelete.fullName}</span> isimli veli kaydını silmek üzeresiniz.
                </p>
             </div>
             <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDeleteParent}
                  disabled={isDeleting}
                  className="w-full py-5 bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:bg-orange-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isDeleting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "EVET, KAYDI SİL"}
                </button>
                <button onClick={() => setParentToDelete(null)} disabled={isDeleting} className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all disabled:opacity-50">VAZGEÇ</button>
             </div>
          </div>
        </div>
      )}

      {/* ÖDEV SİLME ONAY MODALI */}
      {homeworkToDelete && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] p-12 w-full max-w-md border-t-[12px] border-red-600 shadow-2xl animate-in zoom-in duration-200">
             <div className="text-center mb-10">
                <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner border-2 border-red-100">📋</div>
                <h3 className="text-3xl font-black uppercase text-slate-900 italic tracking-tighter leading-tight mb-2">Program Silinsin mi?</h3>
                <p className="text-slate-500 font-bold leading-relaxed px-4">
                   Bu haftalık program kaydı kalıcı olarak silinecektir.
                </p>
             </div>
             <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDeleteHomework}
                  disabled={isDeleting}
                  className="w-full py-5 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:bg-red-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isDeleting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "EVET, PROGRAMI SİL"}
                </button>
                <button onClick={() => setHomeworkToDelete(null)} disabled={isDeleting} className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all disabled:opacity-50">VAZGEÇ</button>
             </div>
          </div>
        </div>
      )}

      {/* Sınav Takibi Modalı */}
      {examsStudent && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl z-50 flex items-center justify-center p-4 md:p-10">
          <div className="bg-white w-full max-w-5xl rounded-[3.5rem] shadow-2xl relative border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 border-b flex justify-between items-center bg-white px-12">
              <button onClick={() => setExamsStudent(null)} className="flex items-center gap-3 text-slate-900 hover:text-emerald-600 font-black transition-all">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-lg text-lg">←</div>
                <span className="text-xs uppercase tracking-widest">Geri Dön</span>
              </button>
              <div className="text-right">
                <h2 className="text-2xl font-black uppercase italic text-slate-900 leading-none">Deneme Takip Paneli</h2>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">{examsStudent.fullName}</p>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-12 bg-slate-50/30">
               <div className="flex justify-between items-center mb-10">
                  <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Sınav Geçmişi</h3>
                  <div className="flex gap-3">
                    <button onClick={() => { setEditingExam({ examType: ExamType.TYT, examName: '', subjects: { matematik: {d:0,y:0,n:0}, fen: {d:0,y:0,n:0}, türkçe: {d:0,y:0,n:0}, sosyal: {d:0,y:0,n:0} }, date: new Date().toISOString().split('T')[0] }); setIsExamModalOpen(true); }} className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-blue-700 transition-all">+ Yeni TYT Sonucu</button>
                    <button onClick={() => { setEditingExam({ examType: ExamType.AYT, examName: '', subjects: { matematik: {d:0,y:0,n:0}, fen: {d:0,y:0,n:0}, sos1: {d:0,y:0,n:0}, sos2: {d:0,y:0,n:0} }, date: new Date().toISOString().split('T')[0] }); setIsExamModalOpen(true); }} className="px-8 py-4 bg-orange-600 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-orange-700 transition-all">+ Yeni AYT Sonucu</button>
                  </div>
               </div>
               <div className="grid grid-cols-1 gap-6">
                  {examResults.filter(e => e.studentId === examsStudent.id).length === 0 ? (
                    <div className="py-20 text-center border-4 border-dashed border-slate-200 rounded-[2.5rem] bg-white opacity-40">
                      <p className="text-slate-400 font-black uppercase tracking-widest text-lg italic leading-none mb-3">Henüz deneme kaydı yok</p>
                    </div>
                  ) : examResults.filter(e => e.studentId === examsStudent.id).map(er => (
                    <div key={er.id} className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm flex items-center gap-8 relative group hover:border-emerald-200 transition-all">
                       <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black ${er.examType === ExamType.TYT ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                          <span className="text-xs tracking-tighter opacity-60 leading-none">TÜR</span>
                          <span className="text-xl tracking-tighter">{er.examType}</span>
                       </div>
                       <div className="flex-1">
                          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{new Date(er.date).toLocaleDateString('tr-TR')}</p>
                          <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">{er.examName}</h4>
                       </div>
                       <div className="grid grid-cols-4 gap-6 text-center border-x border-slate-50 px-8">
                          {er.examType === ExamType.TYT ? (
                            <>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">TR</p><p className="font-black text-slate-900">{sr(er.subjects.türkçe)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">SOS</p><p className="font-black text-slate-900">{sr(er.subjects.sosyal)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">MAT</p><p className="font-black text-slate-900">{sr(er.subjects.matematik)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">FEN</p><p className="font-black text-slate-900">{sr(er.subjects.fen)}</p></div>
                            </>
                          ) : (
                            <>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">MAT</p><p className="font-black text-slate-900">{sr(er.subjects.matematik)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">SOS-1</p><p className="font-black text-slate-900">{sr(er.subjects.sos1)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">SOS-2</p><p className="font-black text-slate-900">{sr(er.subjects.sos2)}</p></div>
                              <div><p className="text-[9px] font-black text-slate-400 uppercase">FEN</p><p className="font-black text-slate-900">{sr(er.subjects.fen)}</p></div>
                            </>
                          )}
                       </div>
                       <div className="text-right w-24">
                          <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none">Toplam Net</p>
                          <p className="text-3xl font-black text-emerald-600 italic tracking-tighter leading-none mt-1">{sr(er.totalNet)}</p>
                       </div>
                       <div className="flex flex-col gap-2 ml-4">
                          <button onClick={() => { setEditingExam(er); setIsExamModalOpen(true); }} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all">✏️</button>
                          <button onClick={() => onDeleteExamResult(er.id)} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all">✕</button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Sınav Formu Modalı - BEYAZ ARKA PLAN */}
      {isExamModalOpen && editingExam && editingExam.subjects && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[110] flex items-center justify-center p-6 overflow-y-auto">
          <form onSubmit={handleSaveExam} className="bg-white rounded-[3.5rem] p-12 w-full max-w-4xl border-4 border-white shadow-2xl my-8">
            <div className="flex justify-between items-start mb-10 border-b border-slate-50 pb-6">
              <div>
                <h3 className="text-3xl font-black uppercase text-slate-900 italic tracking-tighter leading-none">{editingExam.id ? 'Sonucu Güncelle' : 'Yeni Deneme Sonucu'}</h3>
                <p className={`text-[11px] font-black uppercase tracking-[0.3em] mt-3 inline-block px-3 py-1 rounded-lg ${editingExam.examType === ExamType.TYT ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>{editingExam.examType} Sınavı Detayları</p>
              </div>
              <button type="button" onClick={() => {setIsExamModalOpen(false); setEditingExam(null);}} className="text-slate-300 hover:text-red-500 transition-colors text-2xl font-black p-2">✕</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">Sınav Adı / Yayın</label>
                <input required type="text" value={editingExam.examName || ''} onChange={e => setEditingExam({...editingExam, examName: e.target.value})} className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner" placeholder="Örn: 345 Yayınları - 1" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">Sınav Tarihi</label>
                <input required type="date" value={editingExam.date || ''} onChange={e => setEditingExam({...editingExam, date: e.target.value})} className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner" />
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em] italic border-l-4 border-emerald-500 pl-3">Ders Detayları (Doğru / Yanlış)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(editingExam.subjects).map((subject) => {
                  const score = (editingExam.subjects as any)[subject];
                  return (
                    <div key={subject} className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 flex flex-col gap-4 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{subject === 'sos1' ? 'Sosyal-1' : subject === 'sos2' ? 'Sosyal-2' : subject}</span>
                        <span className="px-3 py-1 bg-white border border-emerald-200 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-sm">NET: {score.n}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1 text-center">Doğru</label>
                          <input 
                            type="number" 
                            value={score.d} 
                            min="0"
                            onChange={e => updateSubjectScore(subject, 'd', e.target.value)} 
                            className="w-full p-3 bg-white border-2 border-slate-100 rounded-xl font-black text-center text-emerald-600 outline-none focus:border-emerald-500 transition-all shadow-sm"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1 text-center">Yanlış</label>
                          <input 
                            type="number" 
                            value={score.y} 
                            min="0"
                            onChange={e => updateSubjectScore(subject, 'y', e.target.value)} 
                            className="w-full p-3 bg-white border-2 border-slate-100 rounded-xl font-black text-center text-rose-600 outline-none focus:border-rose-500 transition-all shadow-sm"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-4 mt-12 pt-10 border-t border-slate-50">
               <button type="button" onClick={() => {setIsExamModalOpen(false); setEditingExam(null);}} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-slate-900 text-[10px] hover:bg-red-50 hover:text-red-600 transition-colors">VAZGEÇ</button>
               <button type="submit" className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-black transition-all">SONUCU KAYDET</button>
            </div>
          </form>
        </div>
      )}

      {/* Program Modalı */}
      {homeworkStudent && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl z-50 flex items-center justify-center p-4 md:p-10 overflow-auto">
           <div className="bg-white w-full max-w-7xl rounded-[3.5rem] shadow-2xl relative border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-8 border-b flex justify-between items-center bg-white px-12">
                 <button onClick={() => setHomeworkStudent(null)} className="flex items-center gap-3 text-slate-900 hover:text-orange-600 font-black transition-all group">
                   <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all shadow-lg text-lg">←</div>
                   <span className="text-xs uppercase tracking-widest">Kapat</span>
                 </button>
                 <div className="text-right">
                   <h2 className="text-2xl font-black uppercase italic text-slate-900 leading-none">Öğrenci Programları</h2>
                   <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Öğrenci: {homeworkStudent.fullName}</p>
                 </div>
              </div>
              <div className="p-10 bg-slate-50 flex-1 overflow-auto">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-xl font-black uppercase italic text-slate-900">Program Geçmişi</h3>
                   <button onClick={() => setEditHomework({ studentId: homeworkStudent.id } as any)} className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-blue-700 transition-all">+ Yeni Program Ekle</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {studentHomeworks.length === 0 ? (
                    <div className="col-span-full py-20 text-center border-4 border-dashed border-slate-200 rounded-[2.5rem] bg-white"><p className="text-slate-400 font-black uppercase tracking-widest">Henüz program eklenmemiş.</p></div>
                  ) : studentHomeworks.map(hw => (
                    <div key={hw.id} className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                       <div className="flex justify-between items-start mb-6">
                         <span className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-lg">{new Date(hw.createdAt).toLocaleDateString('tr-TR')}</span>
                         <div className="flex gap-2">
                            <button onClick={() => setViewHomework(hw)} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-blue-500 hover:text-white flex items-center justify-center transition-all">👁️</button>
                            <button onClick={() => setEditHomework(hw)} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all">✏️</button>
                            <button onClick={() => setHomeworkToDelete(hw)} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all">✕</button>
                         </div>
                       </div>
                       <h4 className="text-lg font-black text-slate-900 mb-4 italic uppercase">Haftalık Rapor</h4>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-t pt-4">Atlas Eğitim</p>
                    </div>
                  ))}
                </div>
              </div>
           </div>
        </div>
      )}

      {/* Program Düzenleme */}
      {(editHomework || (editHomework && homeworkStudent)) && (
        <div className="fixed inset-0 bg-white z-[100] flex flex-col">
          <div className="p-6 border-b flex justify-between items-center px-12 bg-white">
            <button onClick={() => setEditHomework(null)} className="flex items-center gap-3 text-slate-900 hover:text-orange-600 font-black transition-all group">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all shadow-md text-lg">←</div>
              <span className="text-xs uppercase tracking-widest">İptal</span>
            </button>
            <h2 className="text-2xl font-black uppercase italic text-slate-900">{editHomework?.id ? 'Program Düzenle' : 'Yeni Program'}</h2>
            <div className="w-24"></div>
          </div>
          <div className="flex-1 overflow-auto p-10 bg-slate-50">
            <div className="max-w-7xl mx-auto">
              <HomeworkBuilder student={homeworkStudent!} initialData={editHomework?.id ? editHomework : undefined} onSave={async (hw) => { let res; if (hw.id) res = await onUpdateHomework!(hw as Homework); else res = await onSaveHomework(hw); if(res.success) { setEditHomework(null); loadStudentHomeworks(homeworkStudent!.id); } }} />
            </div>
          </div>
        </div>
      )}

      {/* Program İzleme */}
      {viewHomework && homeworkStudent && (
        <div className="fixed inset-0 bg-white z-[100] flex flex-col">
          <div className="p-6 border-b flex justify-between items-center px-12 bg-white">
            <button onClick={() => setViewHomework(null)} className="flex items-center gap-3 text-slate-900 hover:text-orange-600 font-black transition-all group">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all shadow-md text-lg">←</div>
              <span className="text-xs uppercase tracking-widest">Geri Dön</span>
            </button>
            <h2 className="text-2xl font-black uppercase italic text-slate-900">Program Önizleme</h2>
            <div className="w-24"></div>
          </div>
          <div className="flex-1 overflow-auto p-10 bg-slate-50">
            <HomeworkViewer homework={viewHomework} student={homeworkStudent} onClose={() => setViewHomework(null)} role={Role.ADMIN} />
          </div>
        </div>
      )}

      {/* Veli Eşleştirme */}
      {selectedParent && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-[3.5rem] p-12 w-full max-w-md border border-slate-200 shadow-2xl relative">
            <h3 className="text-3xl font-black mb-2 uppercase text-slate-900 italic tracking-tighter leading-none">Öğrenci Bağlantısı</h3>
            <p className="text-slate-500 text-sm font-bold mb-10">Veli: <span className="text-blue-600 uppercase font-black">{selectedParent.fullName}</span></p>
            <div className="space-y-6">
              <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest">Öğrenci Seçin</label>
              <select className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all" defaultValue={selectedParent.linkedStudentId || ""} id="studentSelect">
                <option value="">Bağlantısız Kal</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.fullName} ({s.grade}. Sınıf)</option>)}
              </select>
            </div>
            <div className="flex gap-4 mt-12">
               <button onClick={() => setSelectedParent(null)} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-slate-900 text-[10px] hover:bg-red-50 hover:text-red-600 transition-colors">VAZGEÇ</button>
               <button onClick={async () => { const studentId = (document.getElementById('studentSelect') as HTMLSelectElement).value; const res = await onUpdateParent({...selectedParent, linkedStudentId: studentId || null}); if (res.success) setSelectedParent(null); }} className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl">KAYDET</button>
            </div>
          </div>
        </div>
      )}

      {/* Öğrenci Notu Modalı */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-[3.5rem] p-12 w-full max-w-lg border border-slate-200 shadow-2xl">
             <div className="mb-10">
               <h3 className="text-3xl font-black uppercase text-slate-900 italic tracking-tighter leading-none">{selectedStudent.fullName}</h3>
               <p className="text-[11px] font-black text-orange-500 uppercase tracking-widest mt-2">Eğitmen Değerlendirmesi</p>
             </div>
             <textarea className="w-full p-8 border-2 border-slate-100 rounded-[2.5rem] h-56 bg-slate-50 font-bold text-slate-900 text-lg focus:border-orange-500 focus:bg-white outline-none transition-all resize-none shadow-inner" defaultValue={selectedStudent.noteFromAdmin || ''} id="adminNote" placeholder="Öğrenci hakkındaki notlarınız..." />
             <div className="flex gap-4 mt-10">
               <button onClick={() => setSelectedStudent(null)} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-slate-900 text-[10px] hover:bg-slate-200 transition-colors">GERİ DÖN</button>
               <button onClick={() => { const note = (document.getElementById('adminNote') as HTMLTextAreaElement).value; onUpdateStudent({...selectedStudent, noteFromAdmin: note}).then(() => setSelectedStudent(null)); }} className="flex-1 py-5 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl">NOTU KAYDET</button>
             </div>
          </div>
        </div>
      )}
    </SharedLayout>
  );
};

export default AdminDashboard;
