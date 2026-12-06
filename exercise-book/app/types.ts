// 题目数据类型
export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // 索引，0-3
  explanation: string;
  subject: string; // 科目
}

// 错题记录类型
export interface Mistake {
  question: Question;
  wrongAnswer: number;
  timestamp: number;
}

// 学习记录类型
export interface StudyRecord {
  questionId: number;
  subject: string;
  isCorrect: boolean;
  timestamp: number;
}

// 科目统计类型
export interface SubjectStats {
  subject: string;
  total: number;
  correct: number;
  accuracy: number;
}

// 用户角色类型
export type UserRole = 'student' | 'teacher';

// 科目信息类型
export interface SubjectInfo {
  name: string;
  count: number;
  progress: number;
  completed: number;
}
