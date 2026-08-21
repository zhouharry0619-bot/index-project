import { Question } from '../types';

// 默认题目数据（示例题目）
export const questions: Question[] = [
  {
    id: 1,
    subject: '数学',
    question: '2 + 2 等于多少？',
    options: ['3', '4', '5', '6'],
    correctAnswer: 1,
    explanation: '2 + 2 = 4，这是基本的加法运算。'
  },
  {
    id: 2,
    subject: '数学',
    question: '一个三角形的内角和是多少度？',
    options: ['90°', '180°', '270°', '360°'],
    correctAnswer: 1,
    explanation: '任何三角形的内角和都是 180°。'
  },
  {
    id: 3,
    subject: '英语',
    question: '选择正确的单词：I _____ a student.',
    options: ['is', 'am', 'are', 'be'],
    correctAnswer: 1,
    explanation: '第一人称单数用 "am"，所以正确答案是 "am"。'
  },
  {
    id: 4,
    subject: '英语',
    question: 'What is the past tense of "go"?',
    options: ['goed', 'goes', 'went', 'gone'],
    correctAnswer: 2,
    explanation: 'The past tense of "go" is "went" (不规则变化).'
  },
  {
    id: 5,
    subject: '科学',
    question: '水在多少摄氏度时会沸腾？（标准大气压下）',
    options: ['90°C', '100°C', '110°C', '120°C'],
    correctAnswer: 1,
    explanation: '在标准大气压下，水的沸点是 100°C。'
  },
  {
    id: 6,
    subject: '科学',
    question: '下列哪项是可再生能源？',
    options: ['煤炭', '石油', '太阳能', '天然气'],
    correctAnswer: 2,
    explanation: '太阳能是可再生能源，而煤炭、石油和天然气是不可再生的化石能源。'
  }
];
