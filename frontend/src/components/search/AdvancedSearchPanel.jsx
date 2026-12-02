// components/search/AdvancedSearchPanel.jsx
import React, { useState } from 'react';

const AdvancedSearchPanel = () => {
  const [filters, setFilters] = useState({
    dateRange: { start: null, end: null },
    budgetRange: { min: 0, max: 100000000000 },
    lokasi: [],
    kategori: [],
    status: 'all'
  });

  return (
    <div className="advanced-search-panel">
      <h5><i className="fas fa-filter"></i> Filter Lanjutan</h5>
      {/* Implement advanced filters */}
    </div>
  );
};