'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getUsername, getUserRole, getStudentMistakes, clearStudentMistakes, getTeacherClassroom, logout } from '../../../utils/storage';
import { SafeText } from '../../../components/SafeText';
import { useToast } from '../../../components/Toast';
import { Mistake } from '../../../types';

export default function StudentMistakesPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const params = useParams();
  const username = getUsername();
  const userRole = getUserRole();
  const studentUsername = decodeURIComponent(params.username as string);

  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!username || userRole !== 'teacher') {
      router.push('/login');
      return;
    }

    // 检查该学生是否在教师的班级中
    const classroom = getTeacherClassroom(username);
    if (!classroom.students.includes(studentUsername)) {
      showToast('您无权查看该学生的错题', 'error');
      router.push('/teacher');
      return;
    }

    setIsAuthorized(true);
    setMistakes(getStudentMistakes(studentUsername));
  }, [username, userRole, studentUsername, router]);

  const handleClear = () => {
    if (confirm(`确定要清空 ${studentUsername} 的错题本吗？`)) {
      clearStudentMistakes(studentUsername);
      setMistakes([]);
    }
  };

  const handleBack = () => {
    router.push('/teacher');
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
      router.push('/login');
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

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
              ← 返回
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              <SafeText text={studentUsername} />
            </span>
            <span className="text-sm font-medium text-gray-700">的错题本</span>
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
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">📖 错题本</h1>
            <p className="text-gray-500 mt-1">学生：{studentUsername}</p>
          </div>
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
            <p className="text-gray-500">{studentUsername} 目前还没有错题记录</p>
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
                            <span className="ml-2 text-red-600">✗ 学生的选择</span>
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
