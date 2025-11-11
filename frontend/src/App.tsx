/**
 * URL Shortener Application
 * Main application component that orchestrates all child components
 */

import React, { useState, useEffect } from 'react';
import './App.css';

import Header from './components/Header';
import Footer from './components/Footer';
import ErrorPage from './components/ErrorPage';
import URLForm from './components/URLForm';
import Message from './components/Message';
import ResultDisplay from './components/ResultDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import URLListModal from './components/URLListModal';

interface ShortenedURL {
  short_code: string;
  short_url: string;
  long_url: string;
}

interface URLItem {
  short_code: string;
  long_url: string;
  created_at: string;
}

const App: React.FC = () => {
  // State management
  const [longUrl, setLongUrl] = useState<string>('');
  const [shortenedUrl, setShortenedUrl] = useState<ShortenedURL | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [showErrorPage, setShowErrorPage] = useState<boolean>(false);
  const [invalidCode, setInvalidCode] = useState<string>('');
  const [showURLList, setShowURLList] = useState<boolean>(false);
  const [allUrls, setAllUrls] = useState<URLItem[]>([]);
  const [urlsLoading, setUrlsLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const API_BASE_URL = 'http://localhost:8000';

  // check if we are on the error page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    if (window.location.pathname === '/error' && code) {
      setShowErrorPage(true);
      setInvalidCode(code);
    }
  }, []);

  // validate URL format
  const isValidUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  // handle URL shortening
  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // reset states
    setError(null);
    setSuccess(false);
    setCopied(false);
    setShortenedUrl(null);

    // validate input
    if (!longUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!isValidUrl(longUrl)) {
      setError('Please enter a valid URL (must start with http:// or https://)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/shorten`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ long_url: longUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to shorten URL');
      }

      const data: ShortenedURL = await response.json();
      setShortenedUrl(data);
      setSuccess(true);
      
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  // copy shortened URL to clipboard
  const handleCopy = async () => {
    if (!shortenedUrl) return;

    try {
      await navigator.clipboard.writeText(shortenedUrl.short_url);
      setCopied(true);
      
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError('Failed to copy to clipboard');
    }
  };

  // reset form
  const handleReset = () => {
    setLongUrl('');
    setShortenedUrl(null);
    setError(null);
    setSuccess(false);
    setCopied(false);
  };

  // go back to home page from error page
  const handleBackToHome = () => {
    setShowErrorPage(false);
    setInvalidCode('');
    window.location.href = "http://localhost:3000/";
  };

  // fetch all URLs with pagination
  const fetchAllUrls = async (page: number = 1) => {
    setUrlsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/urls?page=${page}&page_size=10`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch URLs');
      }

      const data = await response.json();
      setAllUrls(data.urls);
      setCurrentPage(data.page);
      setTotalPages(data.total_pages);
      setTotalCount(data.total);
    } catch (err) {
      console.error('Error fetching URLs:', err);
      setAllUrls([]);
    } finally {
      setUrlsLoading(false);
    }
  };

  // handle view all URLs button click
  const handleViewAllUrls = () => {
    setShowURLList(true);
    setCurrentPage(1);
    fetchAllUrls(1);
  };

  // close URL list modal
  const handleCloseURLList = () => {
    setShowURLList(false);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchAllUrls(page);
  };

  // handle delete URL
  const handleDeleteUrl = async (shortCode: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/urls/${shortCode}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete URL');
      }

      // refresh the current page
      fetchAllUrls(currentPage);
      
    } catch (err) {
      console.error('Error deleting URL:', err);
      alert('Failed to delete URL. Please try again.');
    }
  };

  // render error page if invalid short code
  if (showErrorPage) {
    return (
      <div className="app">
        <div className="container">
          <ErrorPage 
            invalidCode={invalidCode} 
            onBackToHome={handleBackToHome} 
          />
        </div>
      </div>
    );
  }

  // render main URL shortener page
  return (
    <div className="app">
      <div className="container">
        <Header />

        <main className="main-content">
          <div className="view-all-container">
            <button onClick={handleViewAllUrls} className="view-all-btn">
              View All URLs History
            </button>
          </div>

          <URLForm 
            longUrl={longUrl}
            loading={loading}
            onUrlChange={setLongUrl}
            onSubmit={handleShorten}
          />

          {/* Error message */}
          {error && <Message type="error" message={error} />}

          {/* Success message */}
          {success && !error && <Message type="success" message="URL shortened successfully!" />}

          {/* shortened URL display */}
          {shortenedUrl && (
            <ResultDisplay 
              shortenedUrl={shortenedUrl}
              copied={copied}
              onCopy={handleCopy}
              onReset={handleReset}
            />
          )}

          {/* loading indicator */}
          {loading && <LoadingSpinner />}
        </main>

        <Footer />
      </div>

      {/* URL List Modal */}
      {showURLList && (
        <URLListModal 
          urls={allUrls}
          loading={urlsLoading}
          onClose={handleCloseURLList}
          onDelete={handleDeleteUrl}
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default App;