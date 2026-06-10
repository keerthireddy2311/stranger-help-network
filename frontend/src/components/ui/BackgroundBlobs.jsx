import React from 'react';

const BackgroundBlobs = ({ size = 'w-96 h-96', variant = 'default' }) => {
  if (variant === 'three') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-20 ${size} bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse`}></div>
        <div className={`absolute top-40 right-20 ${size} bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000`}></div>
        <div className={`absolute bottom-20 left-1/2 ${size} bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000`}></div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className={`absolute top-20 left-20 ${size} bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse`}></div>
      <div className={`absolute bottom-20 right-20 ${size} bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse`}></div>
    </div>
  );
};

export default BackgroundBlobs;
