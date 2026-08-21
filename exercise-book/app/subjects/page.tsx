'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getSubjectList, addSubject, deleteSubject, logout } from '../utils/storage';
import { useToast } from '../components/Toast';
import { SafeText } from '../components/SafeText';

export default function SubjectsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const username = getUsername();
  const [subjects, setSubjects] = useState<string[]>([]);
  const [newSubject, setNewSubject] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }
    loadSubjects();
  }, [username, router]);

  const loadSubjects = () => {
    setSubjects(getSubjectList());
  };

  const handleAdd = () => {
    setNewSubject('');
    setShowForm(true);
  };

  const handleSave = () => {
    if (!newSubject.trim()) {
      showToast('请输入科目名称', 'error');
      return;
    }

    if (subjects.includes(newSubject.trim())) {
      showToast('该科目已存在', 'error');
      return;
    }

    addSubject(newSubject.trim());
    setShowForm(false);
    setNewSubject('');
    loadSubjects();
  };

  const handleCancel = () => {
    setShowForm(false);
    setNewSubject('');
  };

  const handleDelete = (subject: string) => {
    if (confirm(`确定要删除"${subject}"科目吗？该科目的所有题目也将被删除。`)) {
      deleteSubject(subject);
      loadSubjects();
    }
  };

  const handleManageQuestions = (subject: string) => {
    router.push(`/admin?subject=${encodeURIComponent(subject)}`);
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

  // 科目颜色映射
  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string; text: string; border: string }> = {
      '数学': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
      '英语': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
      '语文': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
      '物理': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
      '化学': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
      '生物': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
      '历史': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
      '地理': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
    };
    return colors[subject] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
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
          <h1 className="text-2xl font-bold text-gray-800">📚 科目管理</h1>
          {!showForm && (
            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
            >
              + 添加科目
            </button>
          )}
        </div>

        {/* 添加科目表单 */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">添加新科目</h2>
            <div className="flex gap-3">
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="请输入科目名称，如：数学、英语、物理..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                }}
              />
              <button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
              >
                保存
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium px-6 py-2 rounded-lg transition"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 科目列表 */}
        <div className="space-y-3">
          {subjects.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
              <div className="text-6xl mb-4">📚</div>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">还没有学科</h2>
              <p className="text-gray-500 mb-6">请先添加学科</p>
              <button
                onClick={handleAdd}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
              >
                添加学科
              </button>
            </div>
          ) : (
            subjects.map((subject) => {
              const colors = getSubjectColor(subject);
              return (
                <div
                  key={subject}
                  className={`bg-white rounded-xl shadow-sm border-2 ${colors.border} p-5`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full ${colors.bg} flex items-center justify-center ${colors.text} font-bold text-lg`}>
                        {subject.charAt(0)}
                      </div>
                      <h3 className={`text-lg font-semibold ${colors.text}`}>{subject}</h3>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleManageQuestions(subject)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium px-3 py-1 rounded hover:bg-blue-50 transition"
                      >
                        管理题目
                      </button>
                      <button
                        onClick={() => handleDelete(subject)}
                        className="text-red-500 hover:text-red-600 text-sm font-medium px-3 py-1 rounded hover:bg-red-50 transition"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 统计信息 */}
        {subjects.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            共 {subjects.length} 个学科
          </div>
        )}
      </main>
    </div>
  );
}
