import checklistService from '../checklistService';

describe('checklistService', () => {
  beforeEach(() => {
    localStorage.clear();
    checklistService.progress = {};
    jest.spyOn(checklistService, 'syncToBackend').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('getProgress returns default structure for unknown package', () => {
    const progress = checklistService.getProgress('pkg-1', 'ppk', 'preparation');
    expect(progress.packageId).toBe('pkg-1');
    expect(progress.role).toBe('ppk');
    expect(progress.module).toBe('preparation');
    expect(progress.items).toEqual({});
  });

  test('updatePackage and updateItem persist progress in localStorage', () => {
    checklistService.updatePackage('pkg-2', 'vendor', 'bid', 'Paket Jalan');
    checklistService.updateItem('pkg-2', 'vendor', 'bid', 'item1', 'done', 'Lengkap');

    const loaded = checklistService.getProgress('pkg-2', 'vendor', 'bid');
    expect(loaded.packageName).toBe('Paket Jalan');
    expect(loaded.items.item1.status).toBe('done');
    expect(loaded.items.item1.notes).toBe('Lengkap');
  });
});
