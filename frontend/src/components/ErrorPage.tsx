import React from 'react';

interface ErrorPageProps {
  invalidCode: string;
  onBackToHome: () => void;
}

const ErrorPage: React.FC<ErrorPageProps> = ({ invalidCode, onBackToHome }) => {
  return (
    <div className="error-page">
      <h1>Short URL Not Found</h1>
      <p>
        The short URL you're looking for "{invalidCode}"" doesn't exist or has been removed.
      </p>
      <div className="info-box">
        <p><strong>Possible reasons:</strong></p>
        <ul>
          <li>The short code was typed incorrectly</li>
          <li>The link has been deleted</li>
          <li>The URL was never created</li>
        </ul>
      </div>
      
      <div className="button-group">
        <button onClick={onBackToHome} className="btn-primary">
          Go to URL Shortener
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;