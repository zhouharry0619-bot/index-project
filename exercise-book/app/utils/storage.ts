import { Mistake, Question } from '../types';
import { STORAGE_KEYS, USER_DATA_PREFIX } from './constants';
import { questions as defaultQuestions } from '../data/questions';
import type { StudyRecord, SubjectStats } from '../types';

// 重新导出类型以保持向后兼容
export type { StudyRecord, SubjectStats } from '../types';

// 用户名管理
export const getUsername = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.USERNAME);
};

export const setUsername = (name: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USERNAME, name);
};

export const clearUsername = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.USERNAME);
};

// 角色管理 ('student' | 'teacher')
export const getUserRole = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.USER_ROLE);
};

export const setUserRole = (role: 'student' | 'teacher'): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
};

export const clearUserRole = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
};

// 所有用户注册（用于教师搜索学生）
export const getAllUsers = (): string[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
  return data ? JSON.parse(data) : [];
};

export const registerUser = (username: string): void => {
  if (typeof window === 'undefined') return;
  const users = getAllUsers();
  if (!users.includes(username)) {
    users.push(username);
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
  }
};

// 教师-学生关联管理
export interface Classroom {
  teacher: string;
  students: string[];
}

export const getTeacherClassroom = (teacher: string): Classroom => {
  if (typeof window === 'undefined') return { teacher, students: [] };
  const data = localStorage.getItem(STORAGE_KEYS.TEACHER_CLASSROOM);
  const allClassrooms: Classroom[] = data ? JSON.parse(data) : [];
  return allClassrooms.find(c => c.teacher === teacher) || { teacher, students: [] };
};

export const addStudentToClassroom = (teacher: string, student: string): void => {
  if (typeof window === 'undefined') return;
  const data = localStorage.getItem(STORAGE_KEYS.TEACHER_CLASSROOM);
  const allClassrooms: Classroom[] = data ? JSON.parse(data) : [];

  const classroomIndex = allClassrooms.findIndex(c => c.teacher === teacher);
  if (classroomIndex >= 0) {
    if (!allClassrooms[classroomIndex].students.includes(student)) {
      allClassrooms[classroomIndex].students.push(student);
    }
  } else {
    allClassrooms.push({ teacher, students: [student] });
  }

  localStorage.setItem(STORAGE_KEYS.TEACHER_CLASSROOM, JSON.stringify(allClassrooms));
};

export const removeStudentFromClassroom = (teacher: string, student: string): void => {
  if (typeof window === 'undefined') return;
  const data = localStorage.getItem(STORAGE_KEYS.TEACHER_CLASSROOM);
  const allClassrooms: Classroom[] = data ? JSON.parse(data) : [];

  const classroomIndex = allClassrooms.findIndex(c => c.teacher === teacher);
  if (classroomIndex >= 0) {
    allClassrooms[classroomIndex].students = allClassrooms[classroomIndex].students.filter(s => s !== student);
    localStorage.setItem(STORAGE_KEYS.TEACHER_CLASSROOM, JSON.stringify(allClassrooms));
  }
};

// 错题管理
export const getMistakes = (): Mistake[] => {
  if (typeof window === 'undefined') return [];
  const username = getUsername();
  if (!username) return [];
  const studentKey = `exercise_book_mistakes_${username}`;
  const data = localStorage.getItem(studentKey);
  return data ? JSON.parse(data) : [];
};

export const addMistake = (question: Question, wrongAnswer: number): void => {
  if (typeof window === 'undefined') return;
  const username = getUsername();
  if (!username) return;
  const studentKey = `exercise_book_mistakes_${username}`;
  const mistakes = getMistakes();
  const newMistake: Mistake = {
    question,
    wrongAnswer,
    timestamp: Date.now()
  };
  // 避免重复记录同一题目的错误
  const exists = mistakes.some(m => m.question.id === question.id);
  if (!exists) {
    mistakes.push(newMistake);
    localStorage.setItem(studentKey, JSON.stringify(mistakes));
  }
};

export const clearMistakes = (): void => {
  if (typeof window === 'undefined') return;
  const username = getUsername();
  if (!username) return;
  const studentKey = `exercise_book_mistakes_${username}`;
  localStorage.removeItem(studentKey);
};

// 当前题目进度
export const getCurrentQuestionIndex = (): number => {
  if (typeof window === 'undefined') return 0;
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_QUESTION);
  return data ? parseInt(data, 10) : 0;
};

export const setCurrentQuestionIndex = (index: number): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION, index.toString());
};

// 自定义题目管理
export const getCustomQuestions = (): Question[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
  return data ? JSON.parse(data) : [];
};

// 学习记录管理
export const getStudyRecords = (): StudyRecord[] => {
  if (typeof window === 'undefined') return [];
  const username = getUsername();
  if (!username) return [];
  const studentKey = `exercise_book_study_records_${username}`;
  const data = localStorage.getItem(studentKey);
  return data ? JSON.parse(data) : [];
};

export const addStudyRecord = (questionId: number, subject: string, isCorrect: boolean): void => {
  if (typeof window === 'undefined') return;
  const username = getUsername();
  if (!username) return;
  const studentKey = `exercise_book_study_records_${username}`;
  const records = getStudyRecords();

  // 检查是否已经记录过这道题（避免重复记录）
  const existingIndex = records.findIndex(r => r.questionId === questionId);
  if (existingIndex !== -1) {
    // 如果已存在，更新记录
    records[existingIndex] = {
      questionId,
      subject,
      isCorrect,
      timestamp: Date.now()
    };
  } else {
    // 如果不存在，添加新记录
    records.push({
      questionId,
      subject,
      isCorrect,
      timestamp: Date.now()
    });
  }

  localStorage.setItem(studentKey, JSON.stringify(records));
};

export const clearStudyRecords = (): void => {
  if (typeof window === 'undefined') return;
  const username = getUsername();
  if (!username) return;
  const studentKey = `exercise_book_study_records_${username}`;
  localStorage.removeItem(studentKey);
};

// 获取统计数据
export const getStats = () => {
  const records = getStudyRecords();
  const mistakes = getMistakes();

  // 总体统计
  const totalQuestions = records.length;
  const correctCount = records.filter(r => r.isCorrect).length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  // 按科目统计
  const subjectMap = new Map<string, { total: number; correct: number }>();
  records.forEach(record => {
    const current = subjectMap.get(record.subject) || { total: 0, correct: 0 };
    current.total++;
    if (record.isCorrect) current.correct++;
    subjectMap.set(record.subject, current);
  });

  const subjectStats: SubjectStats[] = Array.from(subjectMap.entries()).map(([subject, data]) => ({
    subject,
    total: data.total,
    correct: data.correct,
    accuracy: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0
  })).sort((a, b) => b.total - a.total);

  // 最近7天的练习记录
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const recentRecords = records.filter(r => r.timestamp >= sevenDaysAgo);

  // 按天统计
  const dailyStats = new Map<string, number>();
  recentRecords.forEach(record => {
    const date = new Date(record.timestamp).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    dailyStats.set(date, (dailyStats.get(date) || 0) + 1);
  });

  return {
    totalQuestions,
    correctCount,
    wrongCount: totalQuestions - correctCount,
    accuracy,
    mistakeCount: mistakes.length,
    subjectStats,
    recentCount: recentRecords.length,
    dailyStats: Array.from(dailyStats.entries()).slice(-7)
  };
};

// 科目进度管理
export const getCurrentSubject = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.CURRENT_SUBJECT);
};

export const setCurrentSubject = (subject: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CURRENT_SUBJECT, subject);
};

export const clearCurrentSubject = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.CURRENT_SUBJECT);
};

// 科目题目进度（每个科目独立记录）
export const getSubjectProgress = (subject: string): number => {
  if (typeof window === 'undefined') return 0;
  const data = localStorage.getItem(STORAGE_KEYS.SUBJECT_PROGRESS);
  const progress = data ? JSON.parse(data) : {};
  return progress[subject] || 0;
};

export const setSubjectProgress = (subject: string, index: number): void => {
  if (typeof window === 'undefined') return;
  const data = localStorage.getItem(STORAGE_KEYS.SUBJECT_PROGRESS);
  const progress = data ? JSON.parse(data) : {};
  progress[subject] = index;
  localStorage.setItem(STORAGE_KEYS.SUBJECT_PROGRESS, JSON.stringify(progress));
};

// 获取所有科目及其题目数量
export interface SubjectInfo {
  name: string;
  count: number;
  progress: number;
  completed: number;
}

export const getSubjects = (): SubjectInfo[] => {
  const customQuestions = getCustomQuestions();
  const allQuestions = [...defaultQuestions, ...customQuestions];

  // 从用户定义的科目列表获取科目
  const subjectList = getSubjectList();
  const records = getStudyRecords();

  // 如果没有用户定义的科目，返回空数组
  if (subjectList.length === 0) {
    return [];
  }

  return subjectList.map(name => {
    // 获取该科目的所有题目
    const subjectQuestions = allQuestions.filter(q => q.subject === name);
    const progress = getSubjectProgress(name);

    // 计算该科目已完成（做对过）的题目数
    const completed = new Set(
      records
        .filter(r => r.subject === name && r.isCorrect)
        .map(r => r.questionId)
    ).size;

    return {
      name,
      count: subjectQuestions.length,
      progress,
      completed
    };
  }).sort((a, b) => b.count - a.count); // 按题目数量排序
};

export const getQuestionsBySubject = (subject: string): Question[] => {
  const customQuestions = getCustomQuestions();
  const allQuestions = [...defaultQuestions, ...customQuestions];
  return allQuestions.filter(q => q.subject === subject);
};

// 科目管理（用户自定义科目）
export const getSubjectList = (): string[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
  return data ? JSON.parse(data) : [];
};

export const addSubject = (subject: string): void => {
  if (typeof window === 'undefined') return;
  const subjects = getSubjectList();
  if (!subjects.includes(subject)) {
    subjects.push(subject);
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }
};

export const deleteSubject = (subject: string): void => {
  if (typeof window === 'undefined') return;
  const subjects = getSubjectList();
  const updated = subjects.filter(s => s !== subject);

  // 同时删除该科目的所有题目
  const questions = getCustomQuestions();
  const filteredQuestions = questions.filter(q => q.subject !== subject);
  localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(filteredQuestions));

  localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(updated));
};

// 获取学生的错题（教师用）
export const getStudentMistakes = (studentUsername: string): Mistake[] => {
  if (typeof window === 'undefined') return [];
  const studentKey = `exercise_book_mistakes_${studentUsername}`;
  const data = localStorage.getItem(studentKey);
  return data ? JSON.parse(data) : [];
};

// 获取学生的统计数据（教师用）
export const getStudentStats = (studentUsername: string) => {
  const studentKey = `exercise_book_study_records_${studentUsername}`;
  const data = localStorage.getItem(studentKey);
  const records: StudyRecord[] = data ? JSON.parse(data) : [];
  const mistakes = getStudentMistakes(studentUsername);

  const totalQuestions = records.length;
  const correctCount = records.filter(r => r.isCorrect).length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    username: studentUsername,
    totalQuestions,
    correctCount,
    wrongCount: totalQuestions - correctCount,
    accuracy,
    mistakeCount: mistakes.length
  };
};

// 清除学生的错题（教师用）
export const clearStudentMistakes = (studentUsername: string): void => {
  if (typeof window === 'undefined') return;
  const studentKey = `exercise_book_mistakes_${studentUsername}`;
  localStorage.removeItem(studentKey);
};

// 用户登出 - 只清除当前用户相关数据，不影响其他用户
export const logout = (): void => {
  if (typeof window === 'undefined') return;

  const username = getUsername();
  if (!username) return;

  // 清除当前用户的基本信息
  localStorage.removeItem(STORAGE_KEYS.USERNAME);
  localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_SUBJECT);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_QUESTION);
  localStorage.removeItem(STORAGE_KEYS.SUBJECT_PROGRESS);

  // 清除当前用户的个人数据（带前缀的键）
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(`${USER_DATA_PREFIX}${username}`)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));
};

// 检查用户是否已登录
export const isLoggedIn = (): boolean => {
  return !!getUsername();
};
