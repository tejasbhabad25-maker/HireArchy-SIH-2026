import React from 'react';
import { ShieldCheck, PenTool, Users, BarChart, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onSignUpClick?: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSignUpClick }) => {
  return (
    <div className="flex-1 animate-in fade-in duration-300">
      {/* Hero Section */}
      <main className="max-w-[1400px] mx-auto px-6 pt-16 md:pt-24 pb-20 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 shadow-sm mb-10 hover:shadow-md transition-shadow">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          Trusted by Universities & Employers
        </div>
        
        {/* HireArchy Wordmark */}
        <div className="flex items-center justify-center mb-6">
          <h2
            className="text-5xl md:text-6xl font-black tracking-tight leading-none select-none"
            style={{ fontFamily: "'Inter', 'Outfit', sans-serif" }}
          >
            <span style={{ color: '#3CA3A2' }}>Hire</span>
            <span style={{ color: '#34404E' }}>Archy</span>
          </h2>
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-extrabold tracking-tight mb-8 leading-[1.15]">
          <span className="text-slate-900">Smarter </span>
          <span className="text-teal-500">Verification.</span>
          <br className="hidden md:block" />
          <span className="text-slate-900">Stronger </span>
          <span className="text-indigo-600">Hiring.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-500 max-w-3xl mx-auto mb-16 leading-relaxed font-medium">
          HireArchy automates skill verification, digital signatures and placement matching — built for the future of talent.
        </p>

        {/* Quick Overview (Hero Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24 text-left">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800/80 hover:shadow-xl hover:border-indigo-400/60 hover:-translate-y-1.5 transition-all duration-300">
            <div className="w-14 h-14 bg-indigo-50/90 dark:bg-indigo-950/50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 shadow-xs">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-[1.1rem] font-bold text-slate-900 dark:text-white mb-3">Skill Verification</h3>
            <p className="text-[0.95rem] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">AI-powered evaluation of technical and soft skills for trusted results.</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800/80 hover:shadow-xl hover:border-teal-400/60 hover:-translate-y-1.5 transition-all duration-300">
            <div className="w-14 h-14 bg-teal-50/90 dark:bg-teal-950/50 rounded-2xl flex items-center justify-center text-teal-600 mb-6 shadow-xs">
              <PenTool className="w-7 h-7" />
            </div>
            <h3 className="text-[1.1rem] font-bold text-slate-900 dark:text-white mb-3">Digital Signatures</h3>
            <p className="text-[0.95rem] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">Secure, tamper-proof NOCs and documents, anytime, anywhere.</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800/80 hover:shadow-xl hover:border-purple-400/60 hover:-translate-y-1.5 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-50/90 dark:bg-purple-950/50 rounded-2xl flex items-center justify-center text-purple-600 mb-6 shadow-xs">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-[1.1rem] font-bold text-slate-900 dark:text-white mb-3">Smart Matching</h3>
            <p className="text-[0.95rem] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">Real-time placement matching for the right opportunities.</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800/80 hover:shadow-xl hover:border-sky-400/60 hover:-translate-y-1.5 transition-all duration-300">
            <div className="w-14 h-14 bg-sky-50/90 dark:bg-sky-950/50 rounded-2xl flex items-center justify-center text-sky-600 mb-6 shadow-xs">
              <BarChart className="w-7 h-7" />
            </div>
            <h3 className="text-[1.1rem] font-bold text-slate-900 dark:text-white mb-3">Analytics Dashboard</h3>
            <p className="text-[0.95rem] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">Track progress, placements and performance insights.</p>
          </div>
        </div>

        {/* CTA */}
        <div className="mb-24 flex flex-col items-center">
          <h2 className="text-xl md:text-2xl font-bold mb-6">
            <span className="text-slate-900">Be Placement Ready. Be </span>
            <span className="text-indigo-600">HireArchy.</span>
          </h2>
          <button 
            onClick={onSignUpClick}
            className="group inline-flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30 hover:shadow-2xl hover:shadow-indigo-600/40 hover:-translate-y-1 duration-200"
          >
            Get Started <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="mt-5 text-[0.95rem] text-slate-500 font-medium">Create your account to verify skills, earn badges and unlock top opportunities.</p>
        </div>

        {/* Stats Section */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2rem] shadow-sm border border-slate-200/80 dark:border-slate-800/80 p-10 md:p-14 max-w-5xl mx-auto mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 text-4xl font-extrabold text-indigo-600 mb-3">
                <Users className="w-7 h-7" /> 10K+
              </div>
              <div className="text-[0.95rem] font-semibold text-slate-500">Students Verified</div>
            </div>
            
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 text-4xl font-extrabold text-teal-600 mb-3">
                <ShieldCheck className="w-7 h-7" /> 500+
              </div>
              <div className="text-[0.95rem] font-semibold text-slate-500">Institutions Onboarded</div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 text-4xl font-extrabold text-purple-600 mb-3">
                <BarChart className="w-7 h-7" /> 2K+
              </div>
              <div className="text-[0.95rem] font-semibold text-slate-500">Companies Connected</div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 text-4xl font-extrabold text-sky-600 mb-3">
                <ShieldCheck className="w-7 h-7" /> 95%
              </div>
              <div className="text-[0.95rem] font-semibold text-slate-500">Verification Accuracy</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
