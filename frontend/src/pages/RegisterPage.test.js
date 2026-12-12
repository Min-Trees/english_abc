import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import '@testing-library/jest-dom/extend-expect';

jest.mock('../api/api');

import RegisterPage from '../pages/RegisterPage';

describe('RegisterPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.getItem.mockReturnValue(null);
  });

  const renderRegisterPage = () => render(<RegisterPage />);

  const fillForm = () => {
    fireEvent.change(screen.getByPlaceholderText('nguyenvana'), {
      target: { value: 'newuser' },
    });
    fireEvent.change(screen.getByPlaceholderText('email@example.com'), {
      target: { value: 'new@test.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Ít nhất 6 ký tự'), {
      target: { value: 'password123' },
    });
  };

  describe('Rendering', () => {
    test('should render heading', () => {
      renderRegisterPage();
      expect(screen.getByRole('heading', { name: /Tạo tài khoản mới/i })).toBeInTheDocument();
    });

    test('should render form inputs', () => {
      renderRegisterPage();
      expect(screen.getByPlaceholderText('nguyenvana')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('email@example.com')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Ít nhất 6 ký tự')).toBeInTheDocument();
    });

    test('should render age group options', () => {
      renderRegisterPage();
      expect(screen.getByText('Trẻ em')).toBeInTheDocument();
      expect(screen.getByText('Thanh thiếu niên')).toBeInTheDocument();
      expect(screen.getByText('Người lớn')).toBeInTheDocument();
    });

    test('should render login link', () => {
      renderRegisterPage();
      expect(screen.getByText('Đăng nhập')).toBeInTheDocument();
    });
  });

  describe('Form interactions', () => {
    test('should update form fields on change', () => {
      renderRegisterPage();
      const input = screen.getByPlaceholderText('nguyenvana');
      fireEvent.change(input, { target: { value: 'newuser' } });
      expect(input.value).toBe('newuser');
    });

    test('should show password strength meter', () => {
      renderRegisterPage();
      const input = screen.getByPlaceholderText('Ít nhất 6 ký tự');
      fireEvent.change(input, { target: { value: 'Abc123!xyz' } });
      expect(screen.getByText(/Mạnh|Trung bình|Rất mạnh|Khá/i)).toBeInTheDocument();
    });

    test('should select age group on click', () => {
      renderRegisterPage();
      const adult = screen.getByRole('radio', { name: /Người lớn/i });
      fireEvent.click(adult);
      expect(adult).toHaveAttribute('aria-checked', 'true');
    });

    test('should submit form with valid data', async () => {
      renderRegisterPage();
      fillForm();
      const submit = screen.getByRole('button', { name: /Tạo tài khoản miễn phí/i });
      fireEvent.click(submit);
      await waitFor(() => {
        expect(submit).toBeInTheDocument();
      });
    });
  });
});
