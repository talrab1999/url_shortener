import React from 'react';

interface ShortenedURL {
  short_code: string;
  short_url: string;
  long_url: string;
}

interface ResultDisplayProps {
  shortenedUrl: ShortenedURL;
  copied: boolean;
  onCopy: () => void;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ 
  shortenedUrl, 
  copied, 
  onCopy, 
  onReset 
}) => {
  return (
    <div className="result-container">
      <h3>Your Shortened URL:</h3>
      
      <div className="url-display">
        <div className="url-box">
          <a 
            href={shortenedUrl.short_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="short-url-link"
          >
            {shortenedUrl.short_url}
          </a>
        </div>
        
        <button 
          onClick={onCopy} 
          className="copy-btn"
          title="Copy to clipboard"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      
    </div>
  );
};

export default ResultDisplay;