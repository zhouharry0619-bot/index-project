'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Question } from '../types';
import { getUsername, getCustomQuestions, getSubjectList, logout } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { useToast } from '../components/Toast';

// 空题目模板
const emptyQuestion: Omit<Question, 'id'> = {
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  explanation: '',
  subject: ''
};

function AdminContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const subject = searchParams.get('subject') || '';
  const username = getUsername();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Omit<Question, 'id'>>(emptyQuestion);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!username) {
      router.push('/login');
      return;
    }

    // 检查科目是否存在
    const subjects = getSubjectList();
    if (!subject || !subjects.includes(subject)) {
      router.push('/subjects');
      return;
    }

    loadQuestions();
  }, [username, router, subject, showToast]);

  const loadQuestions = () => {
    const allQuestions = getCustomQuestions();
    const subjectQuestions = allQuestions.filter(q => q.subject === subject);
    setQuestions(subjectQuestions);
  };

  const handleAdd = () => {
    setFormData({ ...emptyQuestion, subject });
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (question: Question) => {
    setFormData(question);
    setEditingId(question.id);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('确定要删除这道题目吗？')) {
      const allQuestions = getCustomQuestions();
      const updated = allQuestions.filter(q => q.id !== id);
      localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(updated));
      loadQuestions();
    }
  };

  const handleSave = () => {
    // 验证
    if (!formData.question.trim()) {
      showToast('请输入题目内容', 'error');
      return;
    }
    if (formData.options.some(o => !o.trim())) {
      showToast('请填写所有选项', 'error');
      return;
    }
    if (!formData.explanation.trim()) {
      showToast('请输入解析', 'error');
      return;
    }
    if (!formData.subject.trim()) {
      showToast('请输入科目', 'error');
      return;
    }

    const allQuestions = getCustomQuestions();

    if (editingId) {
      // 编辑现有题目
      const updated = allQuestions.map(q =>
        q.id === editingId ? { ...formData, id: editingId } : q
      );
      localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(updated));
    } else {
      // 添加新题目
      const newId = Date.now();
      const newQuestion: Question = { ...formData, id: newId };
      const updated = [...allQuestions, newQuestion];
      localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(updated));
    }

    setShowForm(false);
    setFormData({ ...emptyQuestion });
    setEditingId(null);
    loadQuestions();
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({ ...emptyQuestion });
    setEditingId(null);
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleBack = () => {
    router.push('/subjects');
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
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              ← 返回科目
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">{subject}</span>
            <span className="text-xs text-gray-400">题目管理</span>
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
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">📝 {subject} 题目管理</h1>
          {!showForm && (
            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
            >
              + 添加题目
            </button>
          )}
        </div>

        {/* 添加/编辑表单 */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editingId ? '编辑题目' : '添加新题目'}
            </h2>

            <div className="space-y-4">
              {/* 科目（固定） */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  科目
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
              </div>

              {/* 题目内容 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  题目内容 *
                </label>
                <textarea
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="请输入题目"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {/* 选项 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选项 *
                </label>
                {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <span className="w-8 text-center font-medium text-gray-500">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`选项 ${String.fromCharCode(65 + index)}`}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={formData.correctAnswer === index}
                      onChange={() => setFormData({ ...formData, correctAnswer: index })}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="text-xs text-gray-500">正确</span>
                  </div>
                ))}
              </div>

              {/* 解析 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  解析 *
                </label>
                <textarea
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="请输入答案解析"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {/* 按钮 */}
              <div className="flex gap-3 pt-2">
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
          </div>
        )}

        {/* 题目列表 */}
        <div className="space-y-3">
          {questions.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
              <p className="text-gray-500">还没有题目，点击上方按钮添加</p>
            </div>
          ) : (
            questions.map((question) => (
              <div key={question.id} className="bg-white rounded-xl shadow-sm border p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800 mb-2">{question.question}</h3>
                    <p className="text-sm text-gray-500">
                      正确答案：{String.fromCharCode(65 + question.correctAnswer)}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(question)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium px-3 py-1 rounded hover:bg-blue-50 transition"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(question.id)}
                      className="text-red-500 hover:text-red-600 text-sm font-medium px-3 py-1 rounded hover:bg-red-50 transition"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 统计信息 */}
        {questions.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            共 {questions.length} 道题目
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">加载中...</p>
        </div>
      </div>
    }>
      <AdminContent />
    </Suspense>
  );
}
