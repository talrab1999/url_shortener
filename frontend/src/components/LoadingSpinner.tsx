import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p>Creating your short URL...</p>
    </div>
  );
};

export default LoadingSpinner;