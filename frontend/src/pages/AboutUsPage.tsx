import React from 'react';

const AboutUsPage: React.FC = () => {
  return (
    <div className="py-16 bg-white flex-1 animate-in fade-in duration-300">
      <div className="max-w-[1000px] mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-10">Bridging the Gap Between Skills and Opportunities</h2>
        
        <div className="space-y-6 text-lg text-slate-600 font-medium leading-relaxed mb-16">
          <p>HireArchy is a unified platform designed to connect students, educational institutions, and employers through trusted skill verification and smarter placement workflows.</p>
          <p>We believe that a student's potential should be measured by what they can demonstrate — not just what is written on a resume.</p>
          <p>HireArchy brings skill verification, digital NOC management, student progress tracking, and placement matching into one connected ecosystem.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <div className="p-8 bg-teal-50 border border-teal-100 rounded-3xl">
            <div className="text-teal-700 font-bold text-sm tracking-widest uppercase mb-4">Mission</div>
            <p className="text-slate-700 font-medium text-lg leading-relaxed">Make the journey from learning → verification → approval → employment simpler, more transparent, and more skill-focused.</p>
          </div>
          <div className="p-8 bg-purple-50 border border-purple-100 rounded-3xl">
            <div className="text-purple-700 font-bold text-sm tracking-widest uppercase mb-4">Vision</div>
            <p className="text-slate-700 font-medium text-lg leading-relaxed">Build a trusted bridge between academia and industry where verified skills lead to meaningful opportunities.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUsPage;
