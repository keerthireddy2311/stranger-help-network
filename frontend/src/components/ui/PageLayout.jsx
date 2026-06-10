import React from 'react';
import BackgroundBlobs from './BackgroundBlobs';

const PageLayout = ({ children, className = '', blobVariant = 'default', blobSize = 'w-96 h-96', centered = false }) => {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden ${centered ? 'flex items-center justify-center p-6' : ''} ${className}`}>
      <BackgroundBlobs variant={blobVariant} size={blobSize} />
      {children}
    </div>
  );
};

export default PageLayout;
