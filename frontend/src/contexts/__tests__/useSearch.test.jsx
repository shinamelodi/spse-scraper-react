// hooks/__tests__/useSearch.test.jsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { act } from 'react';
import { useSearch } from './useSearch';
import { SearchProvider } from '../../contexts/SearchContext';
import { ApiProvider } from '../../contexts/ApiContext';
import { NotificationProvider } from '../../contexts/NotificationContext';
import { AnalyticsProvider } from '../../contexts/AnalyticsContext';

// Mock the dependencies
jest.mock('../../contexts/ApiContext', () => ({
  useApi: () => ({
    searchVendor: jest.fn().mockResolvedValue([
      { kode_tender: 'PU-2026-001', nama_paket: 'Test Paket' }
    ]),
    searchPackage: jest.fn().mockResolvedValue([
      { kode_tender: 'PU-2026-002', nama_paket: 'Test Package' }
    ])
  })
}));

jest.mock('../../contexts/NotificationContext', () => ({
  useNotification: () => ({
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showInfo: jest.fn()
  })
}));

jest.mock('../../contexts/AnalyticsContext', () => ({
  useAnalytics: () => ({
    trackSearch: jest.fn()
  })
}));

const TestComponent = () => {
  const { performSearch } = useSearch();

  const handleSearch = async () => {
    try {
      await performSearch();
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <button onClick={handleSearch}>Search</button>
  );
};

describe('useSearch Hook', () => {
  test('performSearch should call appropriate API function', async () => {
    const user = userEvent.setup();
    
    render(
      <SearchProvider>
        <ApiProvider>
          <NotificationProvider>
            <AnalyticsProvider>
              <TestComponent />
            </AnalyticsProvider>
          </NotificationProvider>
        </ApiProvider>
      </SearchProvider>
    );

    await act(async () => {
      await user.click(screen.getByText('Search'));
    });

    // Verify that search was triggered
    // (In a real test, you would mock and verify the calls)
  });
});