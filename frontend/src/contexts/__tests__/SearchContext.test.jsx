// contexts/__tests__/SearchContext.test.jsx
import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchProvider, useSearch } from '../SearchContext';

// Test Component
const TestComponent = () => {
  const {
    keyword,
    filters,
    setKeyword,
    updateFilter,
    resetSearch
  } = useSearch();

  return (
    <div>
      <div data-testid="keyword">{keyword}</div>
      <div data-testid="tahun">{filters.tahun}</div>
      <div data-testid="mode">{filters.mode}</div>
      <div data-testid="limit">{filters.limit}</div>
      
      <button onClick={() => setKeyword('Adhi Karya')}>
        Set Keyword
      </button>
      <button onClick={() => updateFilter('tahun', '2025')}>
        Update Tahun
      </button>
      <button onClick={resetSearch}>
        Reset
      </button>
    </div>
  );
};

describe('SearchContext', () => {
  beforeEach(() => {
    render(
      <SearchProvider>
        <TestComponent />
      </SearchProvider>
    );
  });

  test('initial state should be correct', () => {
    expect(screen.getByTestId('keyword')).toHaveTextContent('');
    expect(screen.getByTestId('tahun')).toHaveTextContent('2026');
    expect(screen.getByTestId('mode')).toHaveTextContent('pupr');
    expect(screen.getByTestId('limit')).toHaveTextContent('10');
  });

  test('setKeyword should update keyword', async () => {
    const user = userEvent.setup();
    
    await user.click(screen.getByText('Set Keyword'));
    
    expect(screen.getByTestId('keyword')).toHaveTextContent('Adhi Karya');
  });

  test('updateFilter should update filter values', async () => {
    const user = userEvent.setup();
    
    await user.click(screen.getByText('Update Tahun'));
    
    expect(screen.getByTestId('tahun')).toHaveTextContent('2025');
  });

  test('resetSearch should reset state', async () => {
    const user = userEvent.setup();
    
    // First set some values
    await user.click(screen.getByText('Set Keyword'));
    await user.click(screen.getByText('Update Tahun'));
    
    // Then reset
    await user.click(screen.getByText('Reset'));
    
    expect(screen.getByTestId('keyword')).toHaveTextContent('');
    expect(screen.getByTestId('tahun')).toHaveTextContent('2025'); // tahun doesn't reset
  });
});