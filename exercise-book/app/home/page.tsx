'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getSubjects, setCurrentSubject, getStats, logout } from '../utils/storage';
import { SafeText } from '../components/SafeText';
import { useToast } from '../components/Toast';

export default function HomePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const username = getUsername();
  const [subjects, setSubjects] = useState<Array<{ name: string; count: number; progress: number; completed: number }>>([]);
  const [stats, setStats] = useState({ totalQuestions: 0, accuracy: 0, mistakeCount: 0 });

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }
    setSubjects(getSubjects());
    setStats(getStats());
  }, [username, router, showToast]);

  const handleSubjectClick = (subjectName: string) => {
    setCurrentSubject(subjectName);
    router.push('/practice');
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
      router.push('/login');
    }
  };

  // 科目颜色映射
  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string; text: string; border: string }> = {
      '编程': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
      'HTML': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
      'CSS': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
      'React': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
      'Python': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
      '网络': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
      '数据库': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
      'Git': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    };
    return colors[subject] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <span className="text-sm text-gray-500">学生：</span>
            <span className="font-medium">
              <SafeText text={username || ''} />
            </span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/profile')}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              我的
            </button>
            <button
              onClick={() => router.push('/mistakes')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              错题本
            </button>
            <button
              onClick={() => router.push('/subjects')}
              className="text-purple-600 hover:text-purple-700 text-sm font-medium"
            >
              添加科目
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
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 欢迎横幅 */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 mb-8 text-white">
          <h1 className="text-2xl font-bold mb-2">
            📚 欢迎回来，<SafeText text={username || ''} />！
          </h1>
          <p className="text-blue-100">选择一个科目开始练习吧</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalQuestions}</div>
            <div className="text-sm text-gray-500 mt-1">总做题数</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.accuracy}%</div>
            <div className="text-sm text-gray-500 mt-1">正确率</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-orange-500">{stats.mistakeCount}</div>
            <div className="text-sm text-gray-500 mt-1">错题数</div>
          </div>
        </div>

        {/* 科目列表 */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">📖 科目列表</h2>

        {subjects.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">还没有学科</h2>
            <p className="text-gray-500 mb-6">请先添加学科</p>
            <button
              onClick={() => router.push('/subjects')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
            >
              添加学科
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {subjects.map((subject) => {
              const colors = getSubjectColor(subject.name);
              const progressPercent = subject.count > 0 ? Math.round((subject.completed / subject.count) * 100) : 0;

              return (
                <button
                  key={subject.name}
                  onClick={() => handleSubjectClick(subject.name)}
                  className={`bg-white rounded-xl shadow-sm border-2 ${colors.border} p-5 text-left hover:shadow-md transition-all group`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className={`text-lg font-semibold ${colors.text}`}>{subject.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        共 {subject.count} 道题
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-full ${colors.bg} flex items-center justify-center ${colors.text} font-bold`}>
                      {progressPercent}%
                    </div>
                  </div>

                  {/* 进度条 */}
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors.text.replace('text', 'bg')} transition-all duration-300`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    已完成 {subject.completed} / {subject.count} 题
                  </p>

                  <div className={`mt-3 text-sm ${colors.text} opacity-0 group-hover:opacity-100 transition-opacity`}>
                    开始练习 →
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
