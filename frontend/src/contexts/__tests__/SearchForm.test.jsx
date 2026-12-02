// components/search/__tests__/SearchForm.test.jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchProvider } from '../../../contexts/SearchContext';
import SearchForm from '../SearchForm';

describe('SearchForm Component', () => {
  const renderWithProvider = (searchType = 'vendor') => {
    return render(
      <SearchProvider>
        <SearchForm searchType={searchType} />
      </SearchProvider>
    );
  };

  test('renders correctly for vendor search', () => {
    renderWithProvider('vendor');
    
    expect(screen.getByPlaceholderText(/Contoh: Adhi Karya/i)).toBeInTheDocument();
    expect(screen.getByText(/Masukkan nama vendor/i)).toBeInTheDocument();
  });

  test('renders correctly for package search', () => {
    renderWithProvider('package');
    
    expect(screen.getByPlaceholderText(/Contoh: Jalan, Jembatan/i)).toBeInTheDocument();
    expect(screen.getByText(/Masukkan kata kunci/i)).toBeInTheDocument();
  });

  test('updates input value on change', async () => {
    const user = userEvent.setup();
    renderWithProvider('vendor');
    
    const input = screen.getByPlaceholderText(/Contoh: Adhi Karya/i);
    
    await user.type(input, 'Wijaya Karya');
    
    expect(input).toHaveValue('Wijaya Karya');
  });

  test('search button is disabled when input is empty', () => {
    renderWithProvider('vendor');
    
    const button = screen.getByRole('button', { name: /cari/i });
    
    expect(button).toBeDisabled();
  });

  test('search button is enabled when input has value', async () => {
    const user = userEvent.setup();
    renderWithProvider('vendor');
    
    const input = screen.getByPlaceholderText(/Contoh: Adhi Karya/i);
    const button = screen.getByRole('button', { name: /cari/i });
    
    await user.type(input, 'Adhi');
    
    expect(button).not.toBeDisabled();
  });
});