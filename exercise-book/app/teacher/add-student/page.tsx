'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getUserRole, getAllUsers, getTeacherClassroom, addStudentToClassroom, logout } from '../../utils/storage';
import { getSafeUsername } from '../../utils/sanitize';
import { useToast } from '../../components/Toast';
import { SafeText } from '../../components/SafeText';

export default function AddStudentPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const username = getUsername();
  const userRole = getUserRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [availableStudents, setAvailableStudents] = useState<string[]>([]);
  const [classroom, setClassroom] = useState<{ teacher: string; students: string[] }>({ teacher: '', students: [] });

  useEffect(() => {
    if (!username || userRole !== 'teacher') {
      router.push('/login');
      return;
    }

    const teacherClassroom = getTeacherClassroom(username);
    setClassroom(teacherClassroom);

    // 获取所有用户，过滤掉教师自己和已添加的学生
    const allUsers = getAllUsers();
    const available = allUsers.filter(u => u !== username && !teacherClassroom.students.includes(u));
    setAvailableStudents(available);
  }, [username, userRole, router]);

  const handleAddStudent = (student: string) => {
    addStudentToClassroom(username!, student);

    // 更新本地状态
    setClassroom(prev => ({
      ...prev,
      students: [...prev.students, student]
    }));

    setAvailableStudents(prev => prev.filter(s => s !== student));

    // 显示成功提示
    showToast(`${getSafeUsername(student)} 已添加到您的班级！`, 'success');
  };

  const filteredStudents = availableStudents.filter(student =>
    student.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBack = () => {
    router.push('/teacher');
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
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              ← 返回
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">添加学生</span>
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">👨‍🎓 添加学生到班级</h1>

          {/* 搜索框 */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索学生用户名..."
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* 学生列表 */}
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            {searchQuery ? (
              <>
                <div className="text-6xl mb-4">🔍</div>
                <h2 className="text-xl font-semibold text-gray-700 mb-2">未找到学生</h2>
                <p className="text-gray-500">没有找到匹配 "{searchQuery}" 的学生</p>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">👨‍🎓</div>
                <h2 className="text-xl font-semibold text-gray-700 mb-2">没有可添加的学生</h2>
                <p className="text-gray-500">所有学生都已在您的班级中，或者还没有学生注册</p>
              </>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border">
            <div className="px-4 py-3 border-b bg-gray-50">
              <p className="text-sm text-gray-500">找到 {filteredStudents.length} 个学生</p>
            </div>
            <div className="divide-y">
              {filteredStudents.map((student) => (
                <div
                  key={student}
                  className="flex justify-between items-center px-4 py-4 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                      <SafeText text={student.charAt(0).toUpperCase()} />
                    </div>
                    <span className="font-medium text-gray-800">
                      <SafeText text={student} />
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddStudent(student)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
                  >
                    添加
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 已添加的学生提示 */}
        {classroom.students.length > 0 && (
          <div className="mt-6 bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-blue-700">
              ✅ 已添加 {classroom.students.length} 个学生到您的班级
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
