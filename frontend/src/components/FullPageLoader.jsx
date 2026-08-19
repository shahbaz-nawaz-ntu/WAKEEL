// src/components/FullPageLoader.jsx
import React from 'react';
import { GiScales } from 'react-icons/gi';

const FullPageLoader = ({ message = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gradient-to-br from-[#0F4C75] via-[#1B262C] to-[#3282B8]">
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-[#3282B8]/20 blur-[150px] animate-float-orb" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#0F4C75]/30 blur-[150px] animate-float-orb-delayed" />
      
      <div className="relative z-10 flex flex-col items-center">
        {/* Main Spinner with Logo Inside */}
        <div className="relative w-24 h-24 md:w-32 md:h-32">
          {/* Outer Ring - Spinning */}
          <div className="absolute inset-0 rounded-full border-4 border-[#BBE1FA]/20 border-t-[#BBE1FA] border-r-[#3282B8] animate-spin-slow"></div>
          
          {/* Middle Ring - Spinning Opposite Direction */}
          <div className="absolute inset-2 rounded-full border-4 border-[#3282B8]/20 border-b-[#3282B8] border-l-[#BBE1FA] animate-spin-reverse"></div>
          
          {/* Logo Inside */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-[#0F4C75] to-[#3282B8] flex items-center justify-center shadow-2xl border border-white/20">
              <GiScales className="text-4xl md:text-5xl text-white" />
            </div>
          </div>
        </div>
        
        {/* Loading Text */}
        <div className="mt-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Juris<span className="text-[#BBE1FA]">Flow</span>
          </h2>
          <p className="text-sm text-white/50 mt-2 tracking-wider animate-pulse">
            {message}
          </p>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-6 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#3282B8] via-[#BBE1FA] to-[#3282B8] bg-[length:200%_auto] rounded-full animate-progress-shimmer" />
        </div>
      </div>

      <style>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 1.2s linear infinite;
        }

        @keyframes spin-reverse {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        .animate-spin-reverse {
          animation: spin-reverse 1.8s linear infinite;
        }

        @keyframes progress-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .animate-progress-shimmer {
          animation: progress-shimmer 1.5s ease-in-out infinite;
        }

        @keyframes float-orb {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(40px, -30px) scale(1.1); }
        }
        .animate-float-orb {
          animation: float-orb 14s ease-in-out infinite;
        }
        .animate-float-orb-delayed {
          animation: float-orb 16s ease-in-out infinite reverse;
        }
      `}</style>
    </div>
  );
};

export default FullPageLoader;