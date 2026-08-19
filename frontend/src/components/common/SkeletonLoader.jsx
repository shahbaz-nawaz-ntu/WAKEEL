// src/components/common/SkeletonLoader.jsx
import React from 'react';

const SkeletonLoader = ({ 
  type = 'stats', 
  count = 4,
  className = '',
  variant = 'default', // 'default', 'dark', 'light'
}) => {
  
  // Color variants
  const colors = {
    default: {
      bg: 'bg-[#E8ECF1]',
      cardBg: 'bg-white',
      border: 'border-[#BBE1FA]',
      shimmer: 'from-[#E8ECF1] via-[#F0F4F8] to-[#E8ECF1]',
    },
    dark: {
      bg: 'bg-[#2D3748]',
      cardBg: 'bg-[#1A202C]',
      border: 'border-[#2D3748]',
      shimmer: 'from-[#2D3748] via-[#4A5568] to-[#2D3748]',
    },
    light: {
      bg: 'bg-[#F7FAFC]',
      cardBg: 'bg-white',
      border: 'border-[#E2E8F0]',
      shimmer: 'from-[#EDF2F7] via-[#F7FAFC] to-[#EDF2F7]',
    },
  };

  const colorSet = colors[variant] || colors.default;

  // ============================================
  // STATS SKELETON - For dashboard stats cards
  // ============================================
  if (type === 'stats') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 ${className}`}>
        {[...Array(count)].map((_, i) => (
          <div 
            key={i} 
            className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className={`h-4 ${colorSet.bg} rounded w-20`}></div>
                <div className={`h-8 ${colorSet.bg} rounded w-16 mt-2`}></div>
                <div className={`h-3 ${colorSet.bg} rounded w-24 mt-3`}></div>
              </div>
              <div className={`w-10 h-10 ${colorSet.bg} rounded-xl`}></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ============================================
  // CARD SKELETON - For individual cards
  // ============================================
  if (type === 'card') {
    return (
      <div className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse ${className}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className={`h-4 ${colorSet.bg} rounded w-24`}></div>
            <div className={`h-6 ${colorSet.bg} rounded w-32 mt-2`}></div>
            <div className={`h-3 ${colorSet.bg} rounded w-20 mt-3`}></div>
          </div>
          <div className={`w-10 h-10 ${colorSet.bg} rounded-xl`}></div>
        </div>
      </div>
    );
  }

  // ============================================
  // LIST SKELETON - For list items
  // ============================================
  if (type === 'list') {
    return (
      <div className={`space-y-3 animate-pulse ${className}`}>
        {[...Array(count)].map((_, i) => (
          <div 
            key={i} 
            className={`flex items-center gap-4 p-3 ${colorSet.cardBg === 'bg-white' ? 'bg-[#F0F4F8]' : colorSet.cardBg} rounded-xl border ${colorSet.border}`}
          >
            <div className={`w-10 h-10 ${colorSet.bg} rounded-full`}></div>
            <div className="flex-1">
              <div className={`h-4 ${colorSet.bg} rounded w-1/3`}></div>
              <div className={`h-3 ${colorSet.bg} rounded w-1/2 mt-1`}></div>
            </div>
            <div className={`w-16 h-6 ${colorSet.bg} rounded-full`}></div>
          </div>
        ))}
      </div>
    );
  }

  // ============================================
  // CASE CARD SKELETON - For case cards
  // ============================================
  if (type === 'case') {
    return (
      <div className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse ${className}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className={`h-4 ${colorSet.bg} rounded w-1/4`}></div>
            <div className={`h-6 ${colorSet.bg} rounded w-2/3 mt-2`}></div>
            <div className={`h-3 ${colorSet.bg} rounded w-1/3 mt-1`}></div>
          </div>
          <div className={`w-16 h-6 ${colorSet.bg} rounded-full`}></div>
        </div>
        <div className={`h-3 ${colorSet.bg} rounded w-full`}></div>
        <div className={`h-3 ${colorSet.bg} rounded w-3/4 mt-1`}></div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#BBE1FA]">
          <div className={`h-3 ${colorSet.bg} rounded w-24`}></div>
          <div className="flex gap-2">
            <div className={`w-8 h-8 ${colorSet.bg} rounded-lg`}></div>
            <div className={`w-8 h-8 ${colorSet.bg} rounded-lg`}></div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // TABLE SKELETON - For table rows
  // ============================================
  if (type === 'table') {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="flex items-center gap-4 py-3 border-b border-[#BBE1FA]">
          <div className={`h-4 ${colorSet.bg} rounded w-8`}></div>
          <div className={`h-4 ${colorSet.bg} rounded w-24`}></div>
          <div className={`h-4 ${colorSet.bg} rounded w-32 flex-1`}></div>
          <div className={`h-4 ${colorSet.bg} rounded w-20`}></div>
          <div className={`h-4 ${colorSet.bg} rounded w-16`}></div>
        </div>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-3 border-b border-[#BBE1FA]/50">
            <div className={`h-4 ${colorSet.bg} rounded w-8`}></div>
            <div className={`h-4 ${colorSet.bg} rounded w-24`}></div>
            <div className={`h-4 ${colorSet.bg} rounded w-32 flex-1`}></div>
            <div className={`h-4 ${colorSet.bg} rounded w-20`}></div>
            <div className={`h-4 ${colorSet.bg} rounded w-16`}></div>
          </div>
        ))}
      </div>
    );
  }

  // ============================================
  // DETAIL SKELETON - For detail pages
  // ============================================
  if (type === 'detail') {
    return (
      <div className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse ${className}`}>
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-16 h-16 ${colorSet.bg} rounded-full`}></div>
          <div className="flex-1">
            <div className={`h-6 ${colorSet.bg} rounded w-48`}></div>
            <div className={`h-4 ${colorSet.bg} rounded w-32 mt-2`}></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className={`h-3 ${colorSet.bg} rounded w-24`}></div>
              <div className={`h-5 ${colorSet.bg} rounded w-40 mt-1`}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // PROFILE SKELETON - For profile pages
  // ============================================
  if (type === 'profile') {
    return (
      <div className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse ${className}`}>
        <div className="flex flex-col items-center">
          <div className={`w-24 h-24 ${colorSet.bg} rounded-full`}></div>
          <div className={`h-5 ${colorSet.bg} rounded w-32 mt-3`}></div>
          <div className={`h-3 ${colorSet.bg} rounded w-24 mt-1`}></div>
          <div className={`h-10 ${colorSet.bg} rounded w-32 mt-4`}></div>
        </div>
        <div className="mt-6 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-5 h-5 ${colorSet.bg} rounded`}></div>
              <div className={`h-4 ${colorSet.bg} rounded flex-1`}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // CHART SKELETON - For charts
  // ============================================
  if (type === 'chart') {
    return (
      <div className={`${colorSet.cardBg} rounded-xl border ${colorSet.border} p-6 shadow-premium animate-pulse ${className}`}>
        <div className={`h-5 ${colorSet.bg} rounded w-32 mb-6`}></div>
        <div className="flex items-end gap-2 h-48">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i} 
              className={`${colorSet.bg} rounded-t flex-1`}
              style={{ height: `${20 + Math.random() * 60}%` }}
            ></div>
          ))}
        </div>
        <div className="flex justify-between mt-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={`h-3 ${colorSet.bg} rounded w-8`}></div>
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // DEFAULT SKELETON
  // ============================================
  return (
    <div className={`animate-pulse space-y-4 ${className}`}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className={`h-12 ${colorSet.bg} rounded-xl`}></div>
      ))}
    </div>
  );
};

export default SkeletonLoader;