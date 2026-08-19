// src/components/modals/WelcomeModal.jsx
import React, { useEffect } from 'react';
import { FaUserShield, FaUserTie, FaTimes } from 'react-icons/fa';

const WelcomeModal = ({ isOpen, onClose, userRole, userName }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAdmin = userRole === 'admin' || userRole === 'Admin';
  const Icon = isAdmin ? FaUserShield : FaUserTie;
  const gradientBg = isAdmin 
    ? 'bg-gradient-to-br from-[#0F4C75] to-[#3282B8]' 
    : 'bg-gradient-to-br from-[#7C3AED] to-[#8B5CF6]';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl animate-fadeInUp overflow-hidden">
        <div className={`${gradientBg} px-6 py-6 text-center relative`}>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
          >
            <FaTimes className="text-xl" />
          </button>
          
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
            <Icon className="text-4xl text-white" />
          </div>
          
          <h2 className="text-2xl font-bold text-white">
            Welcome {isAdmin ? 'Admin' : 'Associate'}!
          </h2>
          <p className="text-white/80 text-sm mt-1">
            {isAdmin ? 'Administrator Dashboard' : 'Associate Dashboard'}
          </p>
        </div>
        
        <div className="px-6 py-5">
          <div className="text-center mb-4">
            <p className="text-[#1B262C] text-lg font-semibold">
              Hello, {userName || (isAdmin ? 'Admin' : 'Associate')}! 👋
            </p>
            <p className="text-[#6B7280] text-sm mt-1">
              {isAdmin 
                ? 'You have full access to manage cases, users, and system settings.'
                : 'You can view and manage assigned cases from your dashboard.'}
            </p>
          </div>
          
          <div className="bg-[#F0F4F8] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="text-sm text-[#1B262C]">
                {isAdmin 
                  ? '✅ You are logged in as Administrator' 
                  : '✅ You are logged in as Associate'}
              </span>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-full py-3 bg-[#1B262C] hover:bg-[#0F4C75] text-white rounded-xl font-medium transition-all duration-300 hover:shadow-lg"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;