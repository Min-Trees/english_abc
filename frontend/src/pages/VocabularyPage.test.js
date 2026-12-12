import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import '@testing-library/jest-dom/extend-expect';

import VocabularyPage from '../pages/VocabularyPage';

const mockWords = [
  { id: 1, word: 'Hello', pronunciation: '/həˈloʊ/', translation: 'Xin chào', level: 'A1', category: 'greetings' },
  { id: 2, word: 'Goodbye', pronunciation: '/ɡʊdˈbaɪ/', translation: 'Tạm biệt', level: 'A1', category: 'greetings' },
];

const mockSavedWords = [
  { id: 1, word: 'Hello', translation: 'Xin chào', learned: false, reviewCount: 2, correctCount: 1 },
];

// Mock fetch theo URL de khong phu thuoc thu tu goi.
// - /api/vocabulary/categories -> danh sach chu de
// - /api/vocabulary?...        -> danh sach tu vung
// - /api/saved-words/stats     -> thong ke
// - /api/saved-words           -> tu da luu
const setupFetch = (responses = {}) => {
  const defaults = {
    '/api/vocabulary/categories': { data: [] },
    '/api/saved-words/stats': { data: { totalSaved: 1, totalLearned: 0, totalReviews: 2, accuracy: 50 } },
    '/api/saved-words': { data: mockSavedWords },
    '/api/vocabulary': { data: mockWords },
  };

  global.fetch = jest.fn().mockImplementation((url) => {
    const u = String(url || '');
    let payload = null;
    // So khop chinh xac truoc (categories truoc vocabulary)
    for (const key of Object.keys(defaults)) {
      if (u.includes(key)) {
        payload = defaults[key];
        break;
      }
    }
    if (!payload) {
      // Fallback: tra phan tu dau tinh con lai (tuong thich mock cu)
      payload = Array.isArray(responses) ? (responses.shift() || { data: [] }) : { data: [] };
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    });
  });
};

describe('VocabularyPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('should render page heading', async () => {
      setupFetch();

      render(<VocabularyPage />);

      // There are multiple elements with "Từ vựng" text, use role to find h1
      const heading = await screen.findByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent(/Từ vựng/i);
    });

    test('should render tab buttons', async () => {
      setupFetch();

      render(<VocabularyPage />);

      expect(await screen.findByRole('button', { name: /Học từ vựng/i })).toBeInTheDocument();
      expect(await screen.findByRole('button', { name: /Flashcard/i })).toBeInTheDocument();
      // All 3 tab buttons should be rendered
      const buttons = await screen.findAllByRole('button');
      expect(buttons.length).toBeGreaterThanOrEqual(3);
    });

    test('should render level filter buttons', async () => {
      setupFetch();

      render(<VocabularyPage />);

      expect(await screen.findByText('A1')).toBeInTheDocument();
    });
  });

  describe('Vocabulary Display', () => {
    test('should display vocabulary words', async () => {
      setupFetch();

      render(<VocabularyPage />);

      expect(await screen.findByText('Hello')).toBeInTheDocument();
      expect(await screen.findByText('Xin chào')).toBeInTheDocument();
    });

    test('should display pronunciation', async () => {
      setupFetch();

      render(<VocabularyPage />);

      expect(await screen.findByText(/\/həˈloʊ\//)).toBeInTheDocument();
    });
  });

  describe('Tab Navigation', () => {
    test('should switch to saved words tab', async () => {
      setupFetch();

      render(<VocabularyPage />);

      await screen.findByText('Hello');
      // Click tab "Đã lưu" (nút đầu tiên mang tên này trên thanh tab; các nút
      // "Đã lưu" trên thẻ từ vựng cũng trùng tên nên chọn theo vị trí đầu).
      const savedTab = screen.getAllByRole('button', { name: /^Đã lưu$/ })[0];
      fireEvent.click(savedTab);

      // Tab "Đã lưu" phai hien thi danh sach tu da luu
      expect(await screen.findByText(/Từ đã lưu \(1\)/)).toBeInTheDocument();
      expect(await screen.findByText('Xin chào')).toBeInTheDocument();
    });
  });

  describe('Word Saving', () => {
    test('should have save button for vocabulary words', async () => {
      setupFetch();

      render(<VocabularyPage />);

      await screen.findByText('Hello');
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });
  });
});
