import React, { useState } from 'react';
import { login } from '../services/api';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User, token: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
        // Basic validation
        if (!username || !password) {
          setError('请输入用户名和密码');
          return;
        }

        // Call login API
        console.log('Attempting login with:', username, password);
        const { token, user } = await login(username, password);
        console.log('Login successful:', { token, user });
        onLogin(user, token);
      } catch (err) {
        console.error('Login error:', err);
        setError(err instanceof Error ? err.message : '登录失败，请重试');
      } finally {
        setLoading(false);
      }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-slate-800/50 p-8 backdrop-blur-md border border-slate-700 shadow-2xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">食品溯源系统</h2>
          <p className="text-slate-400">请登录以继续</p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-900/20 p-4 text-red-300 border border-red-800">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-1">
              用户名
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className="w-full rounded-lg bg-slate-700/50 border border-slate-600 px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan focus:border-transparent"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
              密码
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg bg-slate-700/50 border border-slate-600 px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan focus:border-transparent"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center rounded-lg bg-gradient-to-r from-tech-cyan to-tech-blue px-4 py-3 text-sm font-medium text-white shadow-lg hover:shadow-xl hover:from-tech-cyan/80 hover:to-tech-blue/80 focus:outline-none focus:ring-2 focus:ring-tech-cyan focus:ring-offset-2 focus:ring-offset-slate-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>登录中...</span>
                </div>
              ) : (
                '登录'
              )}
            </button>
          </div>

          <div className="text-center text-sm">
            <p className="text-slate-500">
              测试账号: admin / admin
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
