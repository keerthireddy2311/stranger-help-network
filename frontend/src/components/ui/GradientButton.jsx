import React from 'react';

const GradientButton = ({ children, className = '', gradient = 'from-purple-600 to-pink-600', ...props }) => {
  return (
    <button
      className={`w-full bg-gradient-to-r ${gradient} text-white py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-semibold disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default GradientButton;
