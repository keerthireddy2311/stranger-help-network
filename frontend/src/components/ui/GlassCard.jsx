import React from 'react';

const GlassCard = ({ children, className = '' }) => {
  return (
    <div className={`backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 ${className}`}>
      {children}
    </div>
  );
};

export default GlassCard;
