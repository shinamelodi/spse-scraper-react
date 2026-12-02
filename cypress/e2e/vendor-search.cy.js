// cypress/e2e/vendor-search.cy.js
describe('Vendor Search Flow', () => {
  beforeEach(() => {
    cy.visit('/vendor');
  });

  it('searches for vendor successfully', () => {
    // Isi form pencarian
    cy.get('[data-testid="search-input"]')
      .type('Adhi Karya');
    
    cy.get('[data-testid="tahun-select"]')
      .select('2026');
    
    cy.get('[data-testid="search-button"]')
      .click();
    
    // Tunggu hasil
    cy.get('[data-testid="search-results"]', { timeout: 10000 })
      .should('be.visible');
    
    // Verifikasi hasil
    cy.get('[data-testid="result-item"]')
      .should('have.length.at.least', 1);
  });

  it('exports search results to CSV', () => {
    // Lakukan pencarian dulu
    cy.get('[data-testid="search-input"]')
      .type('Adhi Karya');
    
    cy.get('[data-testid="search-button"]')
      .click();
    
    // Klik export
    cy.get('[data-testid="export-button"]')
      .click();
    
    // Verifikasi download
    cy.verifyDownload('rekanan-Adhi-Karya-2026-pu.csv');
  });
});