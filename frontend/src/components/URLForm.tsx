import React from 'react';

interface URLFormProps {
  longUrl: string;
  loading: boolean;
  onUrlChange: (url: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const URLForm: React.FC<URLFormProps> = ({ longUrl, loading, onUrlChange, onSubmit }) => {
  return (
    <form onSubmit={onSubmit} className="url-form">
      <div className="input-group">
        <input
          type="text"
          value={longUrl}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="Enter your long URL here..."
          className="url-input"
          disabled={loading}
        />
        <button 
          type="submit" 
          className="submit-btn"
          disabled={loading}
        >
          {loading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </div>
    </form>
  );
};

export default URLForm;