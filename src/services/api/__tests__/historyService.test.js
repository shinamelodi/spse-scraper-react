import { historyService } from '../historyService';

describe('historyService', () => {
  const mockToken = 'test-jwt-token';

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('getHistory sends Authorization header and query params', async () => {
    const mockPayload = { success: true, history: [], pagination: { total: 0 } };
    global.fetch.mockResolvedValueOnce({
      json: async () => mockPayload,
    });

    const result = await historyService.getHistory(mockToken, {
      page: 2,
      limit: 10,
      days: 7,
      type: 'paket',
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toContain('/history/history?');
    expect(url).toContain('page=2');
    expect(url).toContain('limit=10');
    expect(url).toContain('days=7');
    expect(url).toContain('type=paket');
    expect(options.headers.Authorization).toBe(`Bearer ${mockToken}`);
    expect(result).toEqual(mockPayload);
  });

  test('getStats fetches stats endpoint with token', async () => {
    const mockStats = { success: true, stats: { by_type: [] } };
    global.fetch.mockResolvedValueOnce({
      json: async () => mockStats,
    });

    const result = await historyService.getStats(mockToken);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/history\/stats$/);
    expect(result).toEqual(mockStats);
  });

  test('deleteHistory sends DELETE request for given id', async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({ success: true, deleted: true }),
    });

    const result = await historyService.deleteHistory(mockToken, 42);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/history\/history\/42$/),
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: `Bearer ${mockToken}`,
        }),
      })
    );
    expect(result.deleted).toBe(true);
  });
});
