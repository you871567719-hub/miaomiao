import React, { useState } from 'react';
import { LogIn, LogOut, MessageSquare, ChevronRight } from 'lucide-react';

interface UserAdminProps {
  isAdmin: boolean;
  onLogin: (password: string) => void;
  onLogout: () => void;
}

export default function UserAdmin({ isAdmin, onLogin, onLogout }: UserAdminProps) {
  const [password, setPassword] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(password);
    setPassword('');
    setShowLogin(false);
  };

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-full">
      <div className="mb-2">
        <h2 className="text-xl font-black text-gray-900">设置</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {isAdmin ? (
          <button 
            onClick={onLogout}
            className="w-full p-4 flex items-center justify-between border-b border-gray-50 hover:bg-gray-50 transition-colors text-left"
          >
            <div className="flex items-center space-x-3 text-red-500">
              <LogOut size={20} />
              <span className="font-medium">退出管理端</span>
            </div>
          </button>
        ) : (
          <button 
            onClick={() => setShowLogin(true)}
            className="w-full p-4 flex items-center justify-between border-b border-gray-50 hover:bg-gray-50 transition-colors text-left"
          >
            <div className="flex items-center space-x-3 text-gray-700">
              <LogIn size={20} />
              <span className="font-medium">管理端登录</span>
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        )}

        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left">
          <div className="flex items-center space-x-3 text-gray-700">
            <MessageSquare size={20} />
            <span className="font-medium">意见反馈</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>
      </div>

      {showLogin && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 animate-in fade-in zoom-in duration-200">
            <h3 className="font-bold text-lg text-gray-800 mb-4">管理员登录</h3>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入管理员密码 (admin)" 
                  className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-orange-500"
                  autoFocus
                />
              </div>
              <div className="flex space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowLogin(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors shadow-sm shadow-orange-200"
                >
                  登录
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
