import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import '@testing-library/jest-dom/extend-expect';

jest.mock('../api/api');

import LoginPage from '../pages/LoginPage';

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.getItem.mockReturnValue(null);
    localStorage.setItem.mockClear();
  });

  const renderLoginPage = () => render(<LoginPage />);

  describe('Rendering', () => {
    test('should render login heading', () => {
      renderLoginPage();
      expect(screen.getByRole('heading', { name: /Chào mừng trở lại/i })).toBeInTheDocument();
    });

    test('should render form inputs', () => {
      renderLoginPage();
      expect(screen.getByPlaceholderText('Tên đăng nhập hoặc email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    });

    test('should render submit button', () => {
      renderLoginPage();
      expect(screen.getByRole('button', { name: /^Đăng nhập$/i })).toBeInTheDocument();
    });

    test('should render register link', () => {
      renderLoginPage();
      expect(screen.getByText('Đăng ký miễn phí')).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    test('should update username on change', () => {
      renderLoginPage();
      const input = screen.getByPlaceholderText('Tên đăng nhập hoặc email');
      fireEvent.change(input, { target: { value: 'testuser' } });
      expect(input.value).toBe('testuser');
    });

    test('should update password on change', () => {
      renderLoginPage();
      const input = screen.getByPlaceholderText('••••••••');
      fireEvent.change(input, { target: { value: 'secret123' } });
      expect(input.value).toBe('secret123');
    });

    test('should toggle password visibility', () => {
      renderLoginPage();
      const input = screen.getByPlaceholderText('••••••••');
      expect(input.type).toBe('password');

      const toggle = screen.getByRole('button', { name: /hiện mật khẩu/i });
      fireEvent.click(toggle);
      expect(input.type).toBe('text');

      fireEvent.click(screen.getByRole('button', { name: /ẩn mật khẩu/i }));
      expect(input.type).toBe('password');
    });
  });

  describe('Navigation', () => {
    test('should link to register page', () => {
      renderLoginPage();
      const link = screen.getByText('Đăng ký miễn phí').closest('a');
      expect(link.getAttribute('href')).toBe('/register');
    });
  });
});
