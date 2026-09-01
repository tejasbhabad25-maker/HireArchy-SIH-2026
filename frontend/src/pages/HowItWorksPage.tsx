import React from 'react';

const HowItWorksPage: React.FC = () => {
  return (
    <div className="py-16 bg-[#F8FAFC] flex-1 animate-in fade-in duration-300">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6">From Skills to Opportunities — Simplified</h2>
          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            Follow a simple journey from building your profile to discovering the right placement opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          <div className="hidden md:block absolute top-[50px] left-10 right-10 h-1 bg-slate-200 z-0"></div>

          {[
            { step: '01', title: 'Create Your Profile', desc: 'Create your profile and add your academic information, skills, qualifications, and achievements.', color: 'bg-indigo-600' },
            { step: '02', title: 'Verify Your Skills', desc: 'Complete assessments to demonstrate your technical and soft skills and earn verified skill badges.', color: 'bg-teal-500' },
            { step: '03', title: 'Get Institution Approval', desc: 'Submit NOC requests digitally and track the approval process through the platform.', color: 'bg-purple-500' },
            { step: '04', title: 'Get Matched', desc: 'Discover relevant opportunities based on your verified skills, qualifications, and employer requirements.', color: 'bg-sky-500' }
          ].map((item, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center md:items-start text-center md:text-left bg-white md:bg-transparent p-6 md:p-0 rounded-2xl md:rounded-none shadow-sm md:shadow-none border border-slate-100 md:border-none mb-4 md:mb-0">
              <div className={`w-14 h-14 ${item.color} text-white rounded-full flex items-center justify-center font-bold text-xl mb-6 shadow-lg shadow-${item.color}/30 border-4 border-white mx-auto md:mx-0`}>
                {item.step}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
              <p className="text-[0.95rem] text-slate-500 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-xl font-bold text-slate-900">Verify your skills. Get approved. Find the right opportunity.</p>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
