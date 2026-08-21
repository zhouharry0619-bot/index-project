'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getStats, SubjectStats, clearStudyRecords, logout } from '../utils/storage';
import { SafeText } from '../components/SafeText';

export default function ProfilePage() {
  const router = useRouter();
  const username = getUsername();
  const [stats, setStats] = useState({
    totalQuestions: 0,
    correctCount: 0,
    wrongCount: 0,
    accuracy: 0,
    mistakeCount: 0,
    subjectStats: [] as SubjectStats[],
    recentCount: 0,
    dailyStats: [] as [string, number][]
  });

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }
    setStats(getStats());
  }, [username, router]);

  const handleClearRecords = () => {
    if (confirm('确定要清空所有学习记录吗？此操作不可恢复。')) {
      clearStudyRecords();
      setStats(getStats());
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

  // 获取最大值用于计算图表高度
  const maxDailyCount = Math.max(...stats.dailyStats.map(([, count]) => count), 1);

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
              返回练习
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
        <h1 className="text-2xl font-bold text-gray-800 mb-6">📊 我的学习</h1>

        {stats.totalQuestions === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">📖</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">开始学习吧！</h2>
            <p className="text-gray-500 mb-6">完成第一道题目后，这里将显示你的学习统计</p>
            <button
              onClick={handleBack}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
            >
              去练习
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 总体统计卡片 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.totalQuestions}</div>
                <div className="text-sm text-gray-500 mt-1">总做题数</div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
                <div className="text-3xl font-bold text-green-600">{stats.correctCount}</div>
                <div className="text-sm text-gray-500 mt-1">正确数</div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
                <div className="text-3xl font-bold text-red-500">{stats.wrongCount}</div>
                <div className="text-sm text-gray-500 mt-1">错误数</div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
                <div className="text-3xl font-bold text-purple-600">{stats.accuracy}%</div>
                <div className="text-sm text-gray-500 mt-1">正确率</div>
              </div>
            </div>

            {/* 正确率进度条 */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-800 mb-3">正确率</h3>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    stats.accuracy >= 80 ? 'bg-green-500' :
                    stats.accuracy >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${stats.accuracy}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-sm text-gray-500">
                <span>0%</span>
                <span>{stats.accuracy}%</span>
                <span>100%</span>
              </div>
            </div>

            {/* 科目统计 */}
            {stats.subjectStats.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-800 mb-4">按科目统计</h3>
                <div className="space-y-4">
                  {stats.subjectStats.map((subjectStat) => (
                    <div key={subjectStat.subject}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">{subjectStat.subject}</span>
                        <span className="text-sm text-gray-500">
                          {subjectStat.correct}/{subjectStat.total} ({subjectStat.accuracy}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            subjectStat.accuracy >= 80 ? 'bg-green-500' :
                            subjectStat.accuracy >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${subjectStat.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 最近7天练习趋势 */}
            {stats.dailyStats.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-800 mb-4">最近7天练习</h3>
                <div className="flex items-end justify-between h-32 gap-2">
                  {stats.dailyStats.map(([date, count]) => (
                    <div key={date} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-blue-500 rounded-t transition-all duration-300"
                        style={{ height: `${(count / maxDailyCount) * 100}%`, minHeight: '4px' }}
                      />
                      <div className="text-xs text-gray-500 mt-2 text-center">{date}</div>
                      <div className="text-xs font-medium text-gray-700">{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 错题数量 */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">错题本</h3>
                  <p className="text-sm text-gray-500 mt-1">当前有 {stats.mistakeCount} 道错题</p>
                </div>
                <button
                  onClick={() => router.push('/mistakes')}
                  className="bg-orange-100 hover:bg-orange-200 text-orange-700 font-medium px-4 py-2 rounded-lg transition"
                >
                  查看错题
                </button>
              </div>
            </div>

            {/* 清空记录按钮 */}
            <div className="text-center">
              <button
                onClick={handleClearRecords}
                className="text-sm text-gray-400 hover:text-red-500 transition"
              >
                清空学习记录
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
