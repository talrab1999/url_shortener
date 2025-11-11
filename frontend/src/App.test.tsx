import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

// Mock fetch API
global.fetch = jest.fn();

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined),
  },
});

describe('URL Shortener App', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    (global.fetch as jest.Mock).mockClear();
    (navigator.clipboard.writeText as jest.Mock).mockClear();
  });

  // Basic Rendering Tests
  
  test('renders the app title and description', () => {
    render(<App />);
    
    expect(screen.getByText('URL Shortener')).toBeInTheDocument();
    expect(screen.getByText('Shorten your long URLs quickly and easily')).toBeInTheDocument();
  });

  test('renders input field and submit button', () => {
    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    expect(input).toBeInTheDocument();
    expect(button).toBeInTheDocument();
  });

  test('renders view all URLs button', () => {
    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    expect(viewAllButton).toBeInTheDocument();
  });

  test('renders footer with correct text', () => {
    render(<App />);
    
    expect(screen.getByText('Built By Tal')).toBeInTheDocument();
  });

  // Input Validation Tests

  test('updates input value when user types', () => {
    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...') as HTMLInputElement;
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    
    expect(input.value).toBe('https://www.example.com');
  });

  test('shows error when submitting empty URL', async () => {
    render(<App />);
    
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Please enter a URL')).toBeInTheDocument();
    });
  });

  test('shows error for invalid URL format', async () => {
    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'not-a-valid-url' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid url/i)).toBeInTheDocument();
    });
  });

  test('accepts valid URL with http protocol', async () => {
    const mockResponse = {
      short_code: 'abc123XY',
      short_url: 'http://localhost:8000/abc123XY',
      long_url: 'http://www.example.com/',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'http://www.example.com' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('URL shortened successfully!')).toBeInTheDocument();
    });
  });

  test('accepts valid URL with https protocol', async () => {
    const mockResponse = {
      short_code: 'abc123XY',
      short_url: 'http://localhost:8000/abc123XY',
      long_url: 'https://www.example.com/',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('URL shortened successfully!')).toBeInTheDocument();
    });
  });

  // URL Shortening Tests

  test('successfully shortens a valid URL', async () => {
    const mockResponse = {
      short_code: 'abc123XY',
      short_url: 'http://localhost:8000/abc123XY',
      long_url: 'https://www.example.com/',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('URL shortened successfully!')).toBeInTheDocument();
      expect(screen.getByText('http://localhost:8000/abc123XY')).toBeInTheDocument();
    });
  });


  // Loading State Tests

  test('shows loading state during API call', async () => {
    (global.fetch as jest.Mock).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    expect(screen.getByText('Shortening...')).toBeInTheDocument();
    expect(screen.getByText('Creating your short URL...')).toBeInTheDocument();
  });

  test('disables form during loading', async () => {
    (global.fetch as jest.Mock).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...') as HTMLInputElement;
    const button = screen.getByRole('button', { name: /shorten url/i }) as HTMLButtonElement;
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);
  });

  // Error Handling Tests

  test('handles API error gracefully', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: 'Server error' }),
    });

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });
  });

  test('handles network error gracefully', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const button = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  // Copy to Clipboard Tests

  test('copy button copies URL to clipboard', async () => {
    const mockResponse = {
      short_code: 'abc123XY',
      short_url: 'http://localhost:8000/abc123XY',
      long_url: 'https://www.example.com/',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<App />);
    
    const input = screen.getByPlaceholderText('Enter your long URL here...');
    const submitButton = screen.getByRole('button', { name: /shorten url/i });
    
    fireEvent.change(input, { target: { value: 'https://www.example.com' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('http://localhost:8000/abc123XY')).toBeInTheDocument();
    });

    const copyButton = screen.getByRole('button', { name: /copy/i });
    fireEvent.click(copyButton);
    
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('http://localhost:8000/abc123XY');
      expect(screen.getByText(/copied/i)).toBeInTheDocument();
    });
  });

  // View All URLs Modal Tests

  test('opens modal when view all URLs button is clicked', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 0,
        page: 1,
        page_size: 10,
        total_pages: 0,
        has_next: false,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      expect(screen.getByText('All Shortened URLs')).toBeInTheDocument();
    });
  });

  test('displays URLs in modal', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [
          {
            short_code: 'abc123XY',
            long_url: 'https://www.example.com',
            created_at: '2025-11-11 10:30:45',
          },
          {
            short_code: 'def456AB',
            long_url: 'https://www.google.com',
            created_at: '2025-11-11 09:15:22',
          },
        ],
        total: 2,
        page: 1,
        page_size: 10,
        total_pages: 1,
        has_next: false,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      expect(screen.getByText('http://localhost:8000/abc123XY')).toBeInTheDocument();
      expect(screen.getByText('https://www.example.com')).toBeInTheDocument();
      expect(screen.getByText('http://localhost:8000/def456AB')).toBeInTheDocument();
      expect(screen.getByText('https://www.google.com')).toBeInTheDocument();
    });
  });

  test('shows empty state when no URLs exist', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 0,
        page: 1,
        page_size: 10,
        total_pages: 0,
        has_next: false,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      // Use a more flexible text matcher
      expect(screen.getByText(/no shortened urls yet/i)).toBeInTheDocument();
    });
  });

  test('closes modal when close button is clicked', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 0,
        page: 1,
        page_size: 10,
        total_pages: 0,
        has_next: false,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      expect(screen.getByText('All Shortened URLs')).toBeInTheDocument();
    });

    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(screen.queryByText('All Shortened URLs')).not.toBeInTheDocument();
    });
  });

  // Pagination Tests

  test('displays pagination controls when multiple pages exist', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: Array(10).fill(null).map((_, i) => ({
          short_code: `code${i}`,
          long_url: `https://example${i}.com`,
          created_at: '2025-11-11 10:30:45',
        })),
        total: 25,
        page: 1,
        page_size: 10,
        total_pages: 3,
        has_next: true,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    });
  });

  test('previous button is disabled on first page', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 25,
        page: 1,
        page_size: 10,
        total_pages: 3,
        has_next: true,
        has_prev: false,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      const prevButton = screen.getByRole('button', { name: /previous/i });
      expect(prevButton).toBeDisabled();
    });
  });

  test('next button is disabled on last page', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 25,
        page: 3,
        page_size: 10,
        total_pages: 3,
        has_next: false,
        has_prev: true,
      }),
    });

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeDisabled();
    });
  });

  // Delete Functionality Tests

  test('delete button calls API and refreshes list', async () => {
    // Mock initial fetch for URLs
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [
          {
            short_code: 'abc123XY',
            long_url: 'https://www.example.com',
            created_at: '2025-11-11 10:30:45',
          },
        ],
        total: 1,
        page: 1,
        page_size: 10,
        total_pages: 1,
        has_next: false,
        has_prev: false,
      }),
    });

    // Mock window.confirm
    window.confirm = jest.fn(() => true);

    render(<App />);
    
    const viewAllButton = screen.getByRole('button', { name: /view all urls/i });
    fireEvent.click(viewAllButton);
    
    await waitFor(() => {
      expect(screen.getByText('http://localhost:8000/abc123XY')).toBeInTheDocument();
    });

    // Mock delete API call
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'URL deleted successfully' }),
    });

    // Mock refresh call after delete
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        urls: [],
        total: 0,
        page: 1,
        page_size: 10,
        total_pages: 0,
        has_next: false,
        has_prev: false,
      }),
    });

    const deleteButton = screen.getByRole('button', { name: /delete/i });
    fireEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/urls/abc123XY',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });
});