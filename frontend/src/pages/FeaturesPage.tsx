import React from 'react';
import { ShieldCheck, Award, FileSignature, Users, BarChart, CheckCircle } from 'lucide-react';

const FeaturesPage: React.FC = () => {
  return (
    <div className="py-16 bg-white flex-1 animate-in fade-in duration-300">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6">Everything You Need to Become Placement Ready</h2>
          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            HireArchy connects skill verification, academic approvals, and placement opportunities in one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { title: 'Skill Verification', desc: 'Verify technical and soft skills through structured assessments and build a trusted skill profile.', icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Skill Badges & Profiles', desc: 'Earn verified badges for demonstrated skills and showcase your capabilities to potential employers.', icon: Award, color: 'text-teal-600', bg: 'bg-teal-50' },
            { title: 'Digital NOC & Signatures', desc: 'Simplify NOC requests and approvals with secure digital signatures and transparent status tracking.', icon: FileSignature, color: 'text-purple-600', bg: 'bg-purple-50' },
            { title: 'Smart Placement Matching', desc: 'Match students with relevant opportunities based on verified skills, qualifications, and employer requirements.', icon: Users, color: 'text-sky-600', bg: 'bg-sky-50' },
            { title: 'Analytics & Progress Tracking', desc: 'Track student progress, applications, placements, and skill development through centralized analytics.', icon: BarChart, color: 'text-orange-600', bg: 'bg-orange-50' },
            { title: 'Secure Verification', desc: 'Maintain trustworthy academic and skill records with secure authentication and verification mechanisms.', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' }
          ].map((feature, idx) => (
            <div key={idx} className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl hover:bg-white hover:-translate-y-1 transition-all duration-300">
              <div className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center ${feature.color} mb-6`}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-[0.95rem] text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
