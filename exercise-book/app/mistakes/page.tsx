'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getMistakes, clearMistakes, getUsername, logout } from '../utils/storage';
import { SafeText } from '../components/SafeText';
import { Mistake } from '../types';

export default function MistakesPage() {
  const router = useRouter();
  const username = getUsername();
  const [mistakes, setMistakes] = useState<Mistake[]>([]);

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }
    setMistakes(getMistakes());
  }, [username, router]);

  const handleClear = () => {
    if (confirm('确定要清空错题本吗？')) {
      clearMistakes();
      setMistakes([]);
    }
  };

  const handleBack = () => {
    router.push('/home');
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <span className="text-sm text-gray-500">学生：</span>
            <span className="font-medium">
              <SafeText text={username || ''} />
            </span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleBack}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              返回首页
            </button>
            <button
              onClick={() => router.push('/profile')}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              我的
            </button>
            <button
              onClick={() => router.push('/admin')}
              className="text-purple-600 hover:text-purple-700 text-sm font-medium"
            >
              管理题目
            </button>
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 text-sm font-medium"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">📖 错题本</h1>
          {mistakes.length > 0 && (
            <button
              onClick={handleClear}
              className="text-sm text-red-500 hover:text-red-600 font-medium"
            >
              清空错题本
            </button>
          )}
        </div>

        {mistakes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">太棒了！</h2>
            <p className="text-gray-500 mb-6">目前还没有错题记录</p>
            <button
              onClick={handleBack}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
            >
              返回首页
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-500 text-sm">共 {mistakes.length} 道错题</p>

            {mistakes.map((mistake, index) => {
              const { question, wrongAnswer } = mistake;
              const correctOption = String.fromCharCode(65 + question.correctAnswer);
              const wrongOption = String.fromCharCode(65 + wrongAnswer);

              return (
                <div key={question.id} className="bg-white rounded-xl shadow-sm border p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded">
                      {question.subject}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(mistake.timestamp).toLocaleString('zh-CN')}
                    </span>
                  </div>

                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    {index + 1}. {question.question}
                  </h3>

                  {/* 选项 */}
                  <div className="space-y-2 text-sm mb-4">
                    {question.options.map((option, i) => {
                      const letter = String.fromCharCode(65 + i);
                      let bgClass = 'bg-gray-50';

                      if (i === question.correctAnswer) {
                        bgClass = 'bg-green-50 border-green-200';
                      } else if (i === wrongAnswer) {
                        bgClass = 'bg-red-50 border-red-200';
                      }

                      return (
                        <div key={i} className={`p-3 rounded border ${bgClass}`}>
                          <span className="font-medium">{letter}.</span> {option}
                          {i === question.correctAnswer && (
                            <span className="ml-2 text-green-600">✓ 正确</span>
                          )}
                          {i === wrongAnswer && (
                            <span className="ml-2 text-red-600">✗ 你的选择</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* 解析 */}
                  <div className="bg-blue-50 rounded-lg p-4 text-sm">
                    <span className="font-medium text-blue-800">解析：</span>
                    <span className="text-blue-700">{question.explanation}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
