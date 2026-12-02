// cypress/e2e/search.cy.js
describe('SPSE Scraper E2E Tests', () => {
  beforeEach(() => {
    // Mock API responses
    cy.intercept('GET', '**/health', {
      statusCode: 200,
      body: {
        status: 'healthy',
        version: '9.0',
        features: ['paket_search', 'rekanan_search']
      }
    }).as('healthCheck');
    
    cy.intercept('GET', '**/api/search/vendor*', {
      statusCode: 200,
      body: {
        status: 'success',
        data: [{
          no: 1,
          kode_tender: 'PU-2026-001',
          nama_paket: 'Pembangunan Jalan Tol Trans Jawa',
          nama_pemenang: 'PT Adhi Karya Tbk',
          nilai_pagu: 'Rp 2.5 T',
          tanggal: '15 Januari 2026'
        }],
        total: 1
      }
    }).as('vendorSearch');
    
    cy.visit('http://localhost:3000');
    cy.wait('@healthCheck');
  });

  it('should load home page correctly', () => {
    cy.contains('SPSE Scraper v9.0').should('be.visible');
    cy.contains('Pencarian Paket & Pemenang Tender SPSE').should('be.visible');
    cy.contains('🔍 Cari Rekanan').should('be.visible');
    cy.contains('📦 Cari Paket').should('be.visible');
  });

  it('should search for vendor and display results', () => {
    // Navigate to vendor search
    cy.contains('🔍 Cari Rekanan').click();
    cy.url().should('include', '/vendor');
    
    // Fill search form
    cy.get('input[placeholder*="rekanan/vendor"]').type('Adhi Karya');
    cy.get('select').first().select('2026');
    
    // Submit search
    cy.contains('button', 'Cari').click();
    cy.wait('@vendorSearch');
    
    // Verify results
    cy.contains('Pembangunan Jalan Tol Trans Jawa').should('be.visible');
    cy.contains('PT Adhi Karya Tbk').should('be.visible');
    cy.contains('Rp 2.5 T').should('be.visible');
    cy.contains('1 hasil ditemukan').should('be.visible');
  });

  it('should export search results to CSV', () => {
    // Perform search first
    cy.contains('🔍 Cari Rekanan').click();
    cy.get('input[placeholder*="rekanan/vendor"]').type('Adhi Karya');
    cy.contains('button', 'Cari').click();
    cy.wait('@vendorSearch');
    
    // Mock export endpoint
    cy.intercept('GET', '**/api/export/csv*', {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="rekanan-Adhi-Karya-2026-pu.csv"'
      },
      body: 'No,Tahun,LPSE,Kode Tender,Nama Paket,Rekanan/Pemenang,Nilai Pagu\n1,2026,Kementerian PU,PU-2026-001,Pembangunan Jalan Tol,PT Adhi Karya Tbk,Rp 2.5 T'
    }).as('exportCSV');
    
    // Click export
    cy.contains('📥 Export CSV').click();
    cy.wait('@exportCSV');
  });

  it('should handle search errors gracefully', () => {
    // Mock error response
    cy.intercept('GET', '**/api/search/vendor*', {
      statusCode: 500,
      body: {
        status: 'error',
        message: 'Server error'
      }
    }).as('vendorSearchError');
    
    cy.contains('🔍 Cari Rekanan').click();
    cy.get('input[placeholder*="rekanan/vendor"]').type('Invalid Vendor');
    cy.contains('button', 'Cari').click();
    cy.wait('@vendorSearchError');
    
    // Should show error message
    cy.contains('Server error').should('be.visible');
    cy.contains('0 hasil ditemukan').should('be.visible');
  });
});