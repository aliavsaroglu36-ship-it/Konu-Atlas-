
import React, { useState, useEffect, useCallback } from 'react';
import { Role, Student, Admin, Parent, AuthState, Homework, ExamResult } from './types';
import { supabase } from './lib/supabase';
import Landing from './pages/Landing';
import StudentLogin from './pages/StudentLogin';
import StudentRegister from './pages/StudentRegister';
import ParentLogin from './pages/ParentLogin';
import ParentRegister from './pages/ParentRegister';
import AdminLogin from './pages/AdminLogin';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ChatAssistant from './components/ChatAssistant';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
    isAuthenticated: false,
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [stRes, prRes, hwRes, erRes] = await Promise.all([
        supabase.from('students').select('*').order('full_name'),
        supabase.from('parents').select('*').order('full_name'),
        supabase.from('homeworks').select('*').order('created_at', { ascending: false }),
        supabase.from('exam_results').select('*').order('date', { ascending: false })
      ]);

      const mappedStudents: Student[] = stRes.data ? stRes.data.map(s => ({ 
        ...s, 
        fullName: s.full_name, 
        phone: s.phone || '',
        passwordHash: s.password_hash, 
        noteFromAdmin: s.note_from_admin, 
        createdAt: s.created_at, 
        isActive: s.is_active 
      })) : [];

      const mappedParents: Parent[] = prRes.data ? prRes.data.map(p => ({ 
        ...p, 
        fullName: p.full_name, 
        phone: p.phone || '',
        passwordHash: p.password_hash, 
        linkedStudentId: p.linked_student_id, 
        createdAt: p.created_at 
      })) : [];

      const mappedHomeworks: Homework[] = hwRes.data ? hwRes.data.map(h => ({
        id: h.id,
        studentId: h.student_id,
        title: h.title,
        institution: h.institution,
        trackRows: h.track_rows || [],
        weeklyPlan: h.weekly_plan && typeof h.weekly_plan === 'object' ? h.weekly_plan : { 
          pazartesi: '', sali: '', carsamba: '', persembe: '', cuma: '', cumartesi: '', pazar: '' 
        },
        tasks: h.tasks || [],
        qrs: h.qrs || [],
        createdAt: h.created_at
      })) : [];

      const mappedExamResults: ExamResult[] = erRes.data ? erRes.data.map(e => ({
        id: e.id,
        studentId: e.student_id,
        examType: e.exam_type,
        examName: e.exam_name,
        date: e.date,
        subjects: e.subjects || {},
        totalNet: e.total_net || 0,
        createdAt: e.created_at
      })) : [];

      setStudents(mappedStudents);
      setParents(mappedParents);
      setHomeworks(mappedHomeworks);
      setExamResults(mappedExamResults);

    } catch (error) {
      console.error('Veri senkronizasyon hatası:', error);
    }
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      await fetchData();
      const savedAuth = localStorage.getItem('atlas_auth_session');
      if (savedAuth) {
        try {
          const parsed = JSON.parse(savedAuth);
          setAuthState(parsed);
          if (parsed.role === Role.ADMIN) setCurrentPage('admin_dashboard');
          else if (parsed.role === Role.PARENT) setCurrentPage('parent_dashboard');
          else if (parsed.role === Role.STUDENT) setCurrentPage('student_dashboard');
        } catch (e) {
          localStorage.removeItem('atlas_auth_session');
        }
      }
      setLoading(false);
    };

    initializeApp();
    
    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: '*', table: 'students' }, () => fetchData())
      .on('postgres_changes', { event: '*', table: 'parents' }, () => fetchData())
      .on('postgres_changes', { event: '*', table: 'homeworks' }, () => fetchData())
      .on('postgres_changes', { event: '*', table: 'exam_results' }, () => fetchData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchData]);

  const handleLogin = (user: any, role: Role) => {
    const newState = { user, role, isAuthenticated: true };
    setAuthState(newState);
    localStorage.setItem('atlas_auth_session', JSON.stringify(newState));
    
    showToast(`Hoş geldiniz, ${user.fullName}`, 'info');
    if (role === Role.ADMIN) setCurrentPage('admin_dashboard');
    else if (role === Role.PARENT) setCurrentPage('parent_dashboard');
    else setCurrentPage('student_dashboard');
  };

  const handleLogout = () => {
    setAuthState({ user: null, role: null, isAuthenticated: false });
    localStorage.removeItem('atlas_auth_session');
    setCurrentPage('landing');
    showToast('Oturum kapatıldı', 'info');
  };

  const addStudent = async (s: Student) => {
    const { error } = await supabase.from('students').insert([{
      username: s.username,
      full_name: s.fullName,
      phone: s.phone,
      password_hash: s.passwordHash,
      grade: s.grade,
      section: s.section,
      is_active: true
    }]);
    if (!error) {
      await fetchData();
      showToast('Öğrenci kaydı başarıyla eklendi!');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const deleteStudent = async (studentId: string) => {
    try {
      await supabase.from('parents').update({ linked_student_id: null }).eq('linked_student_id', studentId);
      await supabase.from('homeworks').delete().eq('student_id', studentId);
      await supabase.from('exam_results').delete().eq('student_id', studentId);
      const { error } = await supabase.from('students').delete().eq('id', studentId);
      if (error) throw new Error(error.message);
      await fetchData();
      showToast('Öğrenci ve tüm verileri silindi', 'success');
      return { success: true };
    } catch (err: any) {
      showToast(err.message, 'error');
      return { success: false, error: err.message };
    }
  };

  const deleteParent = async (parentId: string) => {
    try {
      const { error } = await supabase.from('parents').delete().eq('id', parentId);
      if (error) throw new Error(error.message);
      await fetchData();
      showToast('Veli kaydı başarıyla silindi');
      return { success: true };
    } catch (err: any) {
      showToast(err.message, 'error');
      return { success: false, error: err.message };
    }
  };

  const deleteHomework = async (id: string) => {
    try {
      const { error } = await supabase.from('homeworks').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await fetchData();
      showToast('Program başarıyla silindi');
      return { success: true };
    } catch (err: any) {
      showToast(err.message, 'error');
      return { success: false, error: err.message };
    }
  };

  const addParent = async (p: Parent) => {
    const { error } = await supabase.from('parents').insert([{
      username: p.username,
      full_name: p.fullName,
      phone: p.phone,
      password_hash: p.passwordHash
    }]);
    if (!error) {
      await fetchData();
      showToast('Veli kaydı oluşturuldu!');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const updateStudent = async (s: Student) => {
    const { error } = await supabase.from('students').update({
      full_name: s.fullName,
      phone: s.phone,
      grade: s.grade,
      section: s.section,
      note_from_admin: s.noteFromAdmin,
      is_active: s.isActive,
    }).eq('id', s.id);
    if (!error) {
      await fetchData();
      showToast('Öğrenci bilgileri güncellendi');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const updateParent = async (p: Parent) => {
    const { error } = await supabase.from('parents').update({
      full_name: p.fullName,
      phone: p.phone,
      linked_student_id: p.linkedStudentId
    }).eq('id', p.id);
    if (!error) {
      await fetchData();
      showToast('Veli bilgileri güncellendi');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const updateHomework = async (hw: Homework) => {
    const { error } = await supabase.from('homeworks').update({
      track_rows: hw.trackRows,
      weekly_plan: hw.weeklyPlan,
      tasks: hw.tasks,
      qrs: hw.qrs
    }).eq('id', hw.id);
    if (!error) {
      await fetchData();
      showToast('Program başarıyla güncellendi');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const saveHomework = async (hw: Partial<Homework>) => {
    const { error } = await supabase.from('homeworks').insert([{
      student_id: hw.studentId,
      title: hw.title,
      institution: hw.institution,
      track_rows: hw.trackRows,
      weekly_plan: hw.weeklyPlan,
      tasks: hw.tasks,
      qrs: hw.qrs
    }]);
    if (!error) {
      await fetchData();
      showToast('Yeni program eklendi!');
      return { success: true };
    }
    return { success: false, error: error.message };
  };

  const saveExamResult = async (res: Partial<ExamResult>) => {
    const { error } = await supabase.from('exam_results').insert([{
      student_id: res.studentId,
      exam_type: res.examType,
      exam_name: res.examName,
      date: res.date,
      subjects: res.subjects,
      total_net: res.totalNet
    }]);
    if (!error) {
      await fetchData();
      showToast('Deneme sonucu eklendi!');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const updateExamResult = async (res: ExamResult) => {
    const { error } = await supabase.from('exam_results').update({
      exam_name: res.examName,
      date: res.date,
      subjects: res.subjects,
      total_net: res.totalNet
    }).eq('id', res.id);
    if (!error) {
      await fetchData();
      showToast('Sınav sonucu güncellendi');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  const deleteExamResult = async (id: string) => {
    const { error } = await supabase.from('exam_results').delete().eq('id', id);
    if (!error) {
      await fetchData();
      showToast('Sınav sonucu silindi');
      return { success: true };
    }
    return { success: false, error: error?.message };
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <div className="font-black text-blue-600 uppercase tracking-[0.5em] animate-pulse">Atlas Yükleniyor...</div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-4">Güvenli Veritabanı Bağlantısı Kuruluyor</p>
    </div>
  );

  return (
    <div className="min-h-screen relative">
      {notification && (
        <div className={`fixed bottom-10 right-10 z-[9999] p-6 rounded-[2rem] shadow-2xl border-2 animate-in slide-in-from-right-10 fade-in duration-300 flex items-center gap-4 ${
          notification.type === 'success' ? 'bg-emerald-600 border-emerald-400 text-white' : 
          notification.type === 'error' ? 'bg-red-600 border-red-400 text-white' : 
          'bg-slate-900 border-slate-700 text-white'
        }`}>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black text-xl">
            {notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : '!'}
          </div>
          <div>
            <p className="font-black uppercase tracking-widest text-[10px] opacity-70">Sistem Mesajı</p>
            <p className="font-black text-sm uppercase tracking-tighter">{notification.message}</p>
          </div>
        </div>
      )}

      {currentPage === 'landing' && <Landing onNavigate={setCurrentPage} />}
      {currentPage === 'student_login' && <StudentLogin onBack={() => setCurrentPage('landing')} onLogin={handleLogin} students={students} />}
      {currentPage === 'student_register' && <StudentRegister onBack={() => setCurrentPage('landing')} onRegister={addStudent} students={students} />}
      {currentPage === 'parent_login' && <ParentLogin onBack={() => setCurrentPage('landing')} onLogin={handleLogin} parents={parents} />}
      {currentPage === 'parent_register' && <ParentRegister onBack={() => setCurrentPage('landing')} onRegister={addParent} parents={parents} />}
      {currentPage === 'admin_login' && <AdminLogin onBack={() => setCurrentPage('landing')} onLogin={handleLogin} />}
      
      {currentPage === 'student_dashboard' && (
        <>
          <StudentDashboard 
            student={authState.user as Student} 
            homeworks={homeworks.filter(h => h.studentId === authState.user?.id)} 
            examResults={examResults.filter(e => e.studentId === authState.user?.id)}
            onLogout={handleLogout} 
            onUpdate={updateStudent} 
            onUpdateHomework={updateHomework}
          />
          <ChatAssistant student={authState.user as Student} />
        </>
      )}
      
      {currentPage === 'parent_dashboard' && (
        <ParentDashboard 
          parent={authState.user as Parent} 
          students={students} 
          homeworks={homeworks} 
          examResults={examResults}
          onLogout={handleLogout} 
          onUpdateParent={updateParent} 
        />
      )}
      
      {currentPage === 'admin_dashboard' && (
        <AdminDashboard 
          admin={authState.user as Admin} 
          students={students} 
          parents={parents} 
          examResults={examResults}
          onLogout={handleLogout} 
          onUpdateStudent={updateStudent} 
          onDeleteStudent={deleteStudent}
          onDeleteParent={deleteParent}
          onDeleteHomework={deleteHomework}
          onUpdateParent={updateParent} 
          onSaveHomework={saveHomework} 
          onUpdateHomework={updateHomework}
          onSaveExamResult={saveExamResult}
          onUpdateExamResult={updateExamResult}
          onDeleteExamResult={deleteExamResult}
        />
      )}
    </div>
  );
};

export default App;
