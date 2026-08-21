// localStorage 键名常量
export const STORAGE_KEYS = {
  USERNAME: 'exercise_book_username',
  USER_ROLE: 'exercise_book_user_role',
  MISTAKES: 'exercise_book_mistakes',
  CURRENT_QUESTION: 'exercise_book_current',
  CUSTOM_QUESTIONS: 'exercise_book_custom_questions',
  STUDY_RECORDS: 'exercise_book_study_records',
  CURRENT_SUBJECT: 'exercise_book_current_subject',
  SUBJECT_PROGRESS: 'exercise_book_subject_progress',
  SUBJECTS: 'exercise_book_subjects',
  TEACHER_CLASSROOM: 'exercise_book_teacher_classroom',
  ALL_USERS: 'exercise_book_all_users'
} as const;

// 用户数据键名前缀
export const USER_DATA_PREFIX = 'exercise_book_';

// 题目相关常量
export const QUESTION_OPTIONS_COUNT = 4;
export const DEFAULT_SUBJECTS = ['数学', '英语', '科学'] as const;

// Toast 持续时间（毫秒）
export const TOAST_DURATION = 3000;
