'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getUserRole, getTeacherClassroom, getStudentStats, removeStudentFromClassroom, logout } from '../utils/storage';
import { SafeText } from '../components/SafeText';

export default function TeacherPage() {
  const router = useRouter();
  const username = getUsername();
  const userRole = getUserRole();
  const [classroom, setClassroom] = useState<{ teacher: string; students: string[] }>({ teacher: '', students: [] });
  const [studentsStats, setStudentsStats] = useState<Array<{ username: string; totalQuestions: number; accuracy: number; mistakeCount: number }>>([]);

  useEffect(() => {
    if (!username || userRole !== 'teacher') {
      router.push('/login');
      return;
    }

    const teacherClassroom = getTeacherClassroom(username);
    setClassroom(teacherClassroom);

    // 获取每个学生的统计数据
    const stats = teacherClassroom.students.map(student => {
      const studentStat = getStudentStats(student);
      return {
        username: student,
        totalQuestions: studentStat.totalQuestions,
        accuracy: studentStat.accuracy,
        mistakeCount: studentStat.mistakeCount
      };
    });
    setStudentsStats(stats);
  }, [username, userRole, router, classroom]);

  const handleRemoveStudent = (student: string) => {
    if (confirm(`确定要将 ${student} 移出班级吗？`)) {
      removeStudentFromClassroom(username!, student);
      const updatedClassroom = getTeacherClassroom(username!);
      setClassroom(updatedClassroom);
      setStudentsStats(studentsStats.filter(s => s.username !== student));
    }
  };

  const handleViewStudentMistakes = (student: string) => {
    router.push(`/teacher/student/${encodeURIComponent(student)}`);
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
            <span className="text-sm text-gray-500">教师：</span>
            <span className="font-medium">{username}</span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/profile')}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              我的
            </button>
            <button
              onClick={() => router.push('/teacher/add-student')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Add Student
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
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg p-6 mb-8 text-white">
          <h1 className="text-2xl font-bold mb-2">👨‍🏫 教师面板</h1>
          <p className="text-purple-100">管理您的班级和学生</p>
        </div>

        {/* 班级统计 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{classroom.students.length}</div>
            <div className="text-sm text-gray-500 mt-1">学生数量</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {studentsStats.reduce((sum, s) => sum + s.totalQuestions, 0)}
            </div>
            <div className="text-sm text-gray-500 mt-1">总做题数</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {studentsStats.length > 0
                ? Math.round(studentsStats.reduce((sum, s) => sum + s.accuracy, 0) / studentsStats.length)
                : 0}%
            </div>
            <div className="text-sm text-gray-500 mt-1">平均正确率</div>
          </div>
        </div>

        {/* 学生列表 */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">📚 我的学生</h2>
          <button
            onClick={() => router.push('/teacher/add-student')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            + 添加学生
          </button>
        </div>

        {classroom.students.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <div className="text-6xl mb-4">👨‍🎓</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">还没有学生</h2>
            <p className="text-gray-500 mb-6">点击上方按钮添加学生到您的班级</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {studentsStats.map((student) => (
              <div
                key={student.username}
                className="bg-white rounded-xl shadow-sm border p-5"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-lg">
                      <SafeText text={student.username.charAt(0).toUpperCase()} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        <SafeText text={student.username} />
                      </h3>
                      <p className="text-sm text-gray-500">
                        {student.totalQuestions} 道题 · {student.accuracy}% 正确率
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewStudentMistakes(student.username)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium px-2 py-1 rounded hover:bg-blue-50 transition"
                    >
                      查看错题
                    </button>
                    <button
                      onClick={() => handleRemoveStudent(student.username)}
                      className="text-red-500 hover:text-red-600 text-sm font-medium px-2 py-1 rounded hover:bg-red-50 transition"
                    >
                      移除
                    </button>
                  </div>
                </div>

                {/* 学生统计 */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-lg font-bold text-blue-600">{student.totalQuestions}</div>
                    <div className="text-xs text-gray-500">做题数</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-lg font-bold text-green-600">{student.accuracy}%</div>
                    <div className="text-xs text-gray-500">正确率</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-lg font-bold text-orange-500">{student.mistakeCount}</div>
                    <div className="text-xs text-gray-500">错题数</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
