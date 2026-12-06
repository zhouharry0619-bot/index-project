'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUsername, getUserRole } from './utils/storage';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const username = getUsername();
    const role = getUserRole();

    if (username) {
      if (role === 'teacher') {
        router.push('/teacher');
      } else {
        router.push('/home');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-500">加载中...</p>
      </div>
    </div>
  );
}
