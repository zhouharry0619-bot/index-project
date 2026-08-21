'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setUsername, setUserRole, registerUser, getUsername, clearUsername, clearUserRole } from '../utils/storage';

export default function LoginPage() {
  const [username, setUsernameInput] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      const trimmedUsername = username.trim();
      const usernameFromStorage = getUsername();

      // 如果切换了用户，先清除旧数据
      if (usernameFromStorage && usernameFromStorage !== trimmedUsername) {
        clearUsername();
        clearUserRole();
      }

      // 确认角色选择
      const roleText = role === 'teacher' ? '教师' : '学生';
      const confirmMsg = `确认以 "${trimmedUsername}" 登录为 ${roleText} 吗？`;
      if (!confirm(confirmMsg)) {
        return;
      }

      setUsername(trimmedUsername);
      setUserRole(role);
      registerUser(trimmedUsername);

      if (role === 'teacher') {
        router.push('/teacher');
      } else {
        router.push('/home');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">📚 习题本</h1>
          <p className="text-gray-500">登录开始练习</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              用户名
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="请输入用户名"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              选择角色
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  role === 'student'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-blue-300 text-gray-600'
                }`}
              >
                <div className="text-2xl mb-1">👨‍🎓</div>
                <div className="font-medium">学生</div>
              </button>
              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  role === 'teacher'
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-200 hover:border-purple-300 text-gray-600'
                }`}
              >
                <div className="text-2xl mb-1">👨‍🏫</div>
                <div className="font-medium">教师</div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!username.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition duration-200"
          >
            {role === 'student' ? '开始练习' : '进入教师面板'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          {role === 'student' ? '学生可以做题、查看错题和学习统计' : '教师可以管理学生和查看学生进度'}
        </div>
      </div>
    </div>
  );
}
