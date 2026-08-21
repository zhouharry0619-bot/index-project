'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Question } from '../types';
import { getUsername, addMistake, getCurrentSubject, getSubjectProgress, setSubjectProgress, addStudyRecord, clearCurrentSubject, logout } from '../utils/storage';
import { useToast } from '../components/Toast';

export default function PracticePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const username = getUsername();
  const [currentSubject, setCurrentSubject] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionsLoaded, setQuestionsLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }

    const subject = getCurrentSubject();
    if (!subject) {
      // 没有选中科目，返回科目选择页
      router.push('/home');
      return;
    }

    setCurrentSubject(subject);

    // 动态导入题目（避免循环依赖）
    const loadQuestions = async () => {
      const { questions: defaultQuestions } = await import('../data/questions');
      const { getCustomQuestions } = await import('../utils/storage');
      const customQuestions = getCustomQuestions();
      const allQuestions = [...defaultQuestions, ...customQuestions];
      const subjectQuestions = allQuestions.filter(q => q.subject === subject);
      setQuestions(subjectQuestions);
      setQuestionsLoaded(true);

      // 恢复进度
      const saved = getSubjectProgress(subject);
      if (saved > 0 && saved < subjectQuestions.length) {
        setCurrentIndex(saved);
      }
    };

    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, router]);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (answerIndex: number) => {
    if (showResult) return;

    const isCorrect = answerIndex === currentQuestion!.correctAnswer;

    setSelectedAnswer(answerIndex);
    setShowResult(true);
    setAnsweredCount(prev => prev + 1);

    // 记录学习统计
    addStudyRecord(currentQuestion!.id, currentQuestion!.subject, isCorrect);

    // 如果答错了，加入错题本
    if (!isCorrect) {
      addMistake(currentQuestion!, answerIndex);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      if (currentSubject) {
        setSubjectProgress(currentSubject, next);
      }
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // 做完了，显示完成信息
      showToast(`🎉 完成！你一共做了 ${answeredCount + 1} 道题`, 'success');
      router.push('/home');
    }
  };

  const handleBack = () => {
    clearCurrentSubject();
    router.push('/home');
  };

  const handleAddQuestions = () => {
    if (currentSubject) {
      router.push(`/admin?subject=${encodeURIComponent(currentSubject)}`);
    }
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
      router.push('/login');
    }
  };

  // 还在加载中
  if (!questionsLoaded || !currentSubject) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 没有题目
  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* 顶部导航 */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <button
                onClick={handleBack}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
              >
                ← 返回科目
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">{currentSubject}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 text-sm font-medium"
            >
              退出
            </button>
          </div>
        </header>

        {/* 主要内容 */}
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">还没有题目</h2>
            <p className="text-gray-500 mb-6">快去添加题目再回来吧（^_^）</p>
            <button
              onClick={handleAddQuestions}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
            >
              添加题目
            </button>
          </div>
        </main>
      </div>
    );
  }

  const isCorrect = selectedAnswer !== null && selectedAnswer === currentQuestion.correctAnswer;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              ← 返回科目
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">{currentSubject}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-red-500 hover:text-red-600 text-sm font-medium"
          >
            退出
          </button>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* 进度指示 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">题目 {currentIndex + 1} / {questions.length}</span>
            <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
              {currentQuestion.subject}
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* 题目卡片 */}
        <div className="bg-white rounded-xl shadow-sm border p-6 md:p-8">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-6">
            {currentQuestion.question}
          </h2>

          {/* 选项 */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              let optionClass = 'w-full text-left p-4 rounded-lg border-2 transition ';

              if (!showResult) {
                optionClass += 'border-gray-200 hover:border-blue-400 hover:bg-blue-50';
              } else {
                if (index === currentQuestion.correctAnswer) {
                  optionClass += 'border-green-500 bg-green-50';
                } else if (index === selectedAnswer && !isCorrect) {
                  optionClass += 'border-red-500 bg-red-50';
                } else {
                  optionClass += 'border-gray-200 bg-gray-50 opacity-50';
                }
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={showResult}
                  className={optionClass}
                >
                  <span className="font-medium mr-3">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                  {showResult && index === currentQuestion.correctAnswer && (
                    <span className="ml-2 text-green-600">✓</span>
                  )}
                  {showResult && index === selectedAnswer && !isCorrect && (
                    <span className="ml-2 text-red-600">✗</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 结果反馈 */}
          {showResult && (
            <div className={`mt-6 p-4 rounded-lg ${isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className={`font-semibold mb-2 ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                {isCorrect ? '🎉 回答正确！' : '❌ 回答错误'}
              </div>
              <div className="text-sm text-gray-700">
                <p className="mb-2">
                  <span className="font-medium">正确答案：</span>
                  {String.fromCharCode(65 + currentQuestion.correctAnswer)}. {currentQuestion.options[currentQuestion.correctAnswer]}
                </p>
                <p>
                  <span className="font-medium">解析：</span>
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          )}

          {/* 下一题按钮 */}
          {showResult && (
            <button
              onClick={handleNext}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition"
            >
              {currentIndex < questions.length - 1 ? '下一题 →' : '完成练习'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
