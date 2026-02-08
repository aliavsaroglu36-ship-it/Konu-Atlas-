
export enum Role {
  STUDENT = 'student',
  ADMIN = 'admin',
  PARENT = 'parent'
}

export enum ExamType {
  TYT = 'TYT',
  AYT = 'AYT'
}

export interface SubjectScore {
  d: number; // Doğru
  y: number; // Yanlış
  n: number; // Net
}

export interface ExamResult {
  id: string;
  studentId: string;
  examType: ExamType;
  examName: string;
  date: string;
  subjects: {
    türkçe?: SubjectScore;
    sosyal?: SubjectScore;
    matematik: SubjectScore;
    fen: SubjectScore;
    sos1?: SubjectScore;
    sos2?: SubjectScore;
  };
  totalNet: number;
  createdAt: string;
}

export interface HomeworkRow {
  id: number;
  exam: string;
  ders: string;
  konu: string;
  kaynak: string;
  isCompleted?: boolean;
  studentNote?: string;
}

export interface Homework {
  id: string;
  studentId: string;
  title: string;
  institution: string;
  trackRows: HomeworkRow[];
  weeklyPlan: {
    pazartesi: string;
    sali: string;
    carsamba: string;
    persembe: string;
    cuma: string;
    cumartesi: string;
    pazar: string;
  };
  tasks: string[];
  qrs: string[];
  createdAt: string;
}

export interface Student {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  passwordHash: string;
  grade: string;
  section: string;
  school?: string;
  parentPhone?: string;
  parentEmail?: string;
  noteFromAdmin?: string;
  createdAt: string;
  isActive: boolean;
  lastLogin?: string;
}

export interface Parent {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  passwordHash: string;
  linkedStudentId: string | null;
  createdAt: string;
}

export interface Admin {
  id: string;
  username: string;
  passwordHash: string;
  fullName: string;
}

export type AuthState = {
  user: Student | Admin | Parent | null;
  role: Role | null;
  isAuthenticated: boolean;
};

export type AppData = {
  students: Student[];
  parents: Parent[];
}
