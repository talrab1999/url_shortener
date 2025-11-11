/**
 * URLListModal Component
 * Displays all shortened URLs in a modal overlay with pagination
 */

import React from 'react';

interface URLItem {
  short_code: string;
  long_url: string;
  created_at: string;
}

interface URLListModalProps {
  urls: URLItem[];
  loading: boolean;
  onClose: () => void;
  onDelete: (shortCode: string) => void;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

const URLListModal: React.FC<URLListModalProps> = ({ 
  urls, 
  loading, 
  onClose, 
  onDelete,
  currentPage,
  totalPages,
  totalCount,
  onPageChange
}) => {
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleDelete = (shortCode: string) => {
    if (window.confirm('Are you sure you want to delete this URL?')) {
      onDelete(shortCode);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>All Shortened URLs</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading URLs...</p>
            </div>
          ) : urls.length === 0 ? (
            <div className="empty-state">
              <p>No shortened URLs yet.</p>
            </div>
          ) : (
            <div className="url-list">
              {urls.map((url) => (
                <div key={url.short_code} className="url-item">
                  <div className="url-item-header">
                    <span className="url-date">{formatDate(url.created_at)}</span>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(url.short_code)}
                      title="Delete URL"
                    >
                       Delete
                    </button>
                  </div>
                  
                  <div className="url-item-content">
                    <div className="url-row">
                      <strong>Short URL:</strong>
                      <div className="url-value">
                        <a 
                          href={`http://localhost:8000/${url.short_code}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          http://localhost:8000/{url.short_code}
                        </a>
                        <button 
                          className="copy-icon-btn"
                          onClick={() => copyToClipboard(`http://localhost:8000/${url.short_code}`)}
                          title="Copy short URL"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="url-row">
                      <strong>Original URL:</strong>
                      <div className="url-value">
                        <span className="long-url-text">{url.long_url}</span>
                        <button 
                          className="copy-icon-btn"
                          onClick={() => copyToClipboard(url.long_url)}
                          title="Copy original URL"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div className="pagination-info">
            <p className="url-count">
              Showing {urls.length > 0 ? ((currentPage - 1) * 10 + 1) : 0} - {Math.min(currentPage * 10, totalCount)} of {totalCount} URLs
            </p>
          </div>
          
          {totalPages > 1 && (
            <div className="pagination-controls">
              <button 
                className="pagination-btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              
              <span className="page-indicator">
                Page {currentPage} of {totalPages}
              </span>
              
              <button 
                className="pagination-btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default URLListModal;