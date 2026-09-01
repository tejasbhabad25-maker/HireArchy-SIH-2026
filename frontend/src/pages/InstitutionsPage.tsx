import React from 'react';
import { ArrowRight, BookOpen, FileSignature, TrendingUp, Users } from 'lucide-react';

interface InstitutionsPageProps {
  onSignUpClick: () => void;
}

const InstitutionsPage: React.FC<InstitutionsPageProps> = ({ onSignUpClick }) => {
  return (
    <div className="py-16 bg-transparent flex-1 animate-in fade-in duration-300">
      <div className="max-w-[1400px] mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[var(--text-primary)] mb-6">A Smarter Placement Ecosystem for Institutions</h2>
          <p className="text-lg text-[var(--text-secondary)] font-medium leading-relaxed">
            Give your placement and academic teams the tools to verify skills, manage approvals, and track student progress from one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {[
            { title: 'Student Skill Insights', desc: 'Monitor verified skills and student progress to understand where your students are placement-ready.', icon: BookOpen, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Digital NOC Management', desc: 'Reduce paperwork by allowing students to submit NOC requests digitally and enabling authorized personnel to review and sign them.', icon: FileSignature, color: 'text-teal-600', bg: 'bg-teal-50' },
            { title: 'Placement Analytics', desc: 'Track applications, placements, skill trends, and student performance through centralized analytics.', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
            { title: 'Industry Connectivity', desc: 'Connect students with relevant employers based on verified capabilities rather than relying only on resumes.', icon: Users, color: 'text-sky-600', bg: 'bg-sky-50' }
          ].map((item, idx) => (
            <div key={idx} className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className={`w-14 h-14 ${item.bg} rounded-2xl flex items-center justify-center ${item.color} mb-6`}>
                <item.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">{item.title}</h3>
              <p className="text-[var(--text-secondary)] leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button 
            onClick={onSignUpClick}
            className="inline-flex items-center gap-3 bg-[var(--primary)] text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-[var(--primary-hover)] transition-all shadow-xl hover:-translate-y-1 duration-200"
          >
            Bring Your Institution Onboard <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstitutionsPage;
