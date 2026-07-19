import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PickerHome from './pages/PickerHome';
import Ledger from './pages/Ledger';
import { Leaf, LogOut, FileText, Home, User } from 'lucide-react';

// Navigation layout wrapper for protected pages
const AppLayout = ({ children }) => {
  const { user, signOutUser } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Logout error:', err.message);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-soft">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/home" className="flex items-center gap-2 group">
            <div className="p-2 bg-eco-50 rounded-xl border border-eco-100 group-hover:scale-105 transition-transform">
              <Leaf className="w-5 h-5 text-eco-600" />
            </div>
            <span className="font-extrabold text-lg text-slate-800 tracking-tight">
              Kachra<span className="text-eco-600">Mitra</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1">
            <Link
              to="/home"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive('/home')
                  ? 'bg-eco-50 text-eco-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <Link
              to="/ledger"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive('/ledger')
                  ? 'bg-eco-50 text-eco-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Ledger</span>
            </Link>
          </nav>

          {/* User Profile Info & Logout */}
          <div className="flex items-center gap-3">
            {/* User Profile (hidden details on extra small screens) */}
            {user && (
              <div className="hidden md:flex flex-col items-end text-right">
                <span className="text-sm font-bold text-slate-800">{user.name || 'User'}</span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-eco-600 bg-eco-50 border border-eco-100 rounded-full px-2 py-0.5 mt-0.5">
                  {user.role}
                </span>
              </div>
            )}

            {/* Logout button */}
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50 transition-all duration-250 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400 font-medium">
        <p>© {new Date().getFullYear()} KachraMitra. All rights reserved.</p>
        <p className="mt-1 text-slate-300">Helping waste pickers & buyers keep the world clean.</p>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes inside layout */}
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <PickerHome />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ledger"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Ledger />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
