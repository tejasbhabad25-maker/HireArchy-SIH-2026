import React, { useState } from 'react';
import { ShieldCheck, PenTool, Users, BarChart, ChevronDown, Menu, X, Award, FileSignature, CheckCircle, TrendingUp, BookOpen, Send, Moon, Sun } from 'lucide-react';
import LoginPage from '../../pages/LoginPage';
import { useThemeStore } from '../../stores/themeStore';

interface PublicLayoutProps {
  onLoginSuccess: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
  children: React.ReactNode;
}

const PublicLayout: React.FC<PublicLayoutProps> = ({ onLoginSuccess, currentPage, onNavigate, children }) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSignupDropdownOpen, setIsSignupDropdownOpen] = useState(false);

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
    setIsMobileMenuOpen(false);
    setIsSignupDropdownOpen(false);
  };

  const navClass = (page: string) => {
    return currentPage === page 
      ? 'text-[var(--primary)] border-b-2 border-[var(--primary)] pb-1 cursor-pointer font-bold' 
      : 'text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors cursor-pointer';
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)] relative overflow-hidden font-sans flex flex-col transition-colors duration-300">
      {/* Glassmorphism Background Mesh Orbs */}
      <div className="glass-bg-container pointer-events-none" aria-hidden="true">
        <div className="glass-orb glass-orb-1" />
        <div className="glass-orb glass-orb-2" />
        <div className="glass-orb glass-orb-3" />
        <div className="glass-orb glass-orb-4" />
      </div>

      {/* Subtle Transparent Logo Watermark */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <img
          src="/logo-transparent.png"
          alt="HireArchy Watermark"
          className="w-[85%] max-w-[720px] opacity-[0.055] object-contain select-none transition-transform duration-500"
          style={{
            transform: currentPage === 'home'
              ? 'translateY(-6%) scale(1)'
              : currentPage === 'institutions'
                ? 'translateY(2%) scale(1.04)'
                : 'translateY(6%) scale(0.96)',
          }}
        />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-[var(--bg)]/80 backdrop-blur-md border-b border-[var(--border)] transition-colors duration-300 shadow-xs">
        <div className="flex items-center justify-between px-6 py-3.5 max-w-[1400px] mx-auto">
          {/* Brand Icon Only */}
          <div
            className="flex items-center cursor-pointer group select-none"
            onClick={() => onNavigate('home')}
          >
            <img
              src="/logo-transparent.png"
              alt="HireArchy"
              className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-8 text-[0.95rem] font-medium">
            <a onClick={() => onNavigate('home')} className={navClass('home')}>Home</a>
            <a onClick={() => onNavigate('features')} className={navClass('features')}>Features</a>
            <a onClick={() => onNavigate('how-it-works')} className={navClass('how-it-works')}>How It Works</a>
            <a onClick={() => onNavigate('institutions')} className={navClass('institutions')}>For Institutions</a>
            <a onClick={() => onNavigate('about')} className={navClass('about')}>About Us</a>
            <a onClick={() => onNavigate('contact')} className={navClass('contact')}>Contact</a>
          </div>

          {/* Auth & Theme Buttons */}
          <div className="hidden lg:flex items-center gap-4">
            <button 
              id="login-btn"
              onClick={() => handleOpenAuth('login')}
              className="px-6 py-2 text-[0.95rem] font-semibold border-2 border-[var(--border)] rounded-xl hover:bg-[var(--surface-elevated)] transition-colors bg-[var(--surface)] text-[var(--text-primary)]"
            >
              Log In
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setIsSignupDropdownOpen(!isSignupDropdownOpen)}
                className="flex items-center gap-2 px-6 py-2 text-[0.95rem] font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
              >
                Sign Up <ChevronDown className="w-4 h-4" />
              </button>
              
              {isSignupDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden py-2 animate-in fade-in slide-in-from-top-2">
                  <button 
                    onClick={() => handleOpenAuth('signup')}
                    className="w-full text-left px-5 py-3 hover:bg-slate-50 flex items-center gap-4 transition-colors"
                  >
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[0.9rem] font-bold text-slate-900">Create Account</div>
                      <div className="text-[0.8rem] text-slate-500">Join HireArchy</div>
                    </div>
                  </button>
                  <button 
                    onClick={() => handleOpenAuth('signup')}
                    className="w-full text-left px-5 py-3 hover:bg-slate-50 flex items-center gap-4 transition-colors border-t border-slate-100"
                  >
                    <div className="bg-purple-50 p-2 rounded-xl text-purple-600">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[0.9rem] font-bold text-slate-900">Request Demo</div>
                      <div className="text-[0.8rem] text-slate-500">See it in action</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-[72px] left-0 right-0 bg-white border-b border-slate-200 shadow-xl p-6 z-50 animate-in slide-in-from-top-4">
            <div className="flex flex-col gap-5 text-center font-medium">
              <a onClick={() => { onNavigate('home'); setIsMobileMenuOpen(false); }} className={currentPage === 'home' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>Home</a>
              <a onClick={() => { onNavigate('features'); setIsMobileMenuOpen(false); }} className={currentPage === 'features' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>Features</a>
              <a onClick={() => { onNavigate('how-it-works'); setIsMobileMenuOpen(false); }} className={currentPage === 'how-it-works' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>How It Works</a>
              <a onClick={() => { onNavigate('institutions'); setIsMobileMenuOpen(false); }} className={currentPage === 'institutions' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>For Institutions</a>
              <a onClick={() => { onNavigate('about'); setIsMobileMenuOpen(false); }} className={currentPage === 'about' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>About Us</a>
              <a onClick={() => { onNavigate('contact'); setIsMobileMenuOpen(false); }} className={currentPage === 'contact' ? 'text-indigo-600 text-lg' : 'text-slate-600 text-lg hover:text-indigo-600'}>Contact</a>
              <hr className="border-slate-100 my-2" />
              <button onClick={() => handleOpenAuth('login')} className="w-full py-3 border-2 border-slate-200 text-slate-800 rounded-xl font-bold">Log In</button>
              <button onClick={() => handleOpenAuth('signup')} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30">Sign Up</button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Page Content */}
      <div className="flex-1">
        {children}
      </div>

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 md:p-8 overflow-y-auto">
          <div className="relative w-full max-w-[1100px] my-auto bg-[var(--bg)] rounded-2xl shadow-2xl overflow-hidden border border-[var(--border)] animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 bg-slate-100/50 hover:bg-slate-200 rounded-full text-slate-600 transition-colors z-[60]"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-h-[90vh] overflow-y-auto">
               <LoginPage onLoginSuccess={onLoginSuccess} initialIsSignUp={authMode === 'signup'} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicLayout;
