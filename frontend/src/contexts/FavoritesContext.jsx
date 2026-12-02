import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

// Create context
const FavoritesContext = createContext(null);

// Custom hook to use favorites context
export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
};

// Favorites Provider Component
export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState({
    vendors: [],
    searches: [],
    packages: []
  });

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('spseFavorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    }
  }, []);

  // Save favorites to localStorage
  const saveToStorage = useCallback((updatedFavorites) => {
    localStorage.setItem('spseFavorites', JSON.stringify(updatedFavorites));
  }, []);

  // Add favorite vendor
  const addFavoriteVendor = useCallback((vendor) => {
    const newFavorites = {
      ...favorites,
      vendors: [...favorites.vendors.filter(v => v.id !== vendor.id), vendor]
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Add favorite search
  const addFavoriteSearch = useCallback((search) => {
    const newFavorites = {
      ...favorites,
      searches: [...favorites.searches.filter(s => s.id !== search.id), search]
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Add favorite package
  const addFavoritePackage = useCallback((pkg) => {
    const newFavorites = {
      ...favorites,
      packages: [...favorites.packages.filter(p => p.id !== pkg.id), pkg]
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Remove favorite vendor
  const removeFavoriteVendor = useCallback((vendorId) => {
    const newFavorites = {
      ...favorites,
      vendors: favorites.vendors.filter(v => v.id !== vendorId)
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Remove favorite search
  const removeFavoriteSearch = useCallback((searchId) => {
    const newFavorites = {
      ...favorites,
      searches: favorites.searches.filter(s => s.id !== searchId)
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Remove favorite package
  const removeFavoritePackage = useCallback((packageId) => {
    const newFavorites = {
      ...favorites,
      packages: favorites.packages.filter(p => p.id !== packageId)
    };
    setFavorites(newFavorites);
    saveToStorage(newFavorites);
  }, [favorites, saveToStorage]);

  // Check if vendor is favorite
  const isVendorFavorite = useCallback((vendorId) => {
    return favorites.vendors.some(v => v.id === vendorId);
  }, [favorites]);

  // Check if search is favorite
  const isSearchFavorite = useCallback((searchId) => {
    return favorites.searches.some(s => s.id === searchId);
  }, [favorites]);

  // Check if package is favorite
  const isPackageFavorite = useCallback((packageId) => {
    return favorites.packages.some(p => p.id === packageId);
  }, [favorites]);

  // Export favorites to CSV
  const exportFavorites = useCallback((type = 'all') => {
    let data = [];
    let filename = '';

    if (type === 'vendors' || type === 'all') {
      data = [...data, ...favorites.vendors];
    }
    if (type === 'searches' || type === 'all') {
      data = [...data, ...favorites.searches];
    }
    if (type === 'packages' || type === 'all') {
      data = [...data, ...favorites.packages];
    }

    if (data.length === 0) {
      alert('Tidak ada data favorites untuk diexport');
      return;
    }

    // Convert to CSV
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => 
      Object.values(item).map(value => 
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(',')
    ).join('\n');
    
    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spse-favorites-${type}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [favorites]);

  // Clear all favorites
  const clearFavorites = useCallback((type = 'all') => {
    if (type === 'all') {
      setFavorites({ vendors: [], searches: [], packages: [] });
      localStorage.removeItem('spseFavorites');
    } else {
      const newFavorites = {
        ...favorites,
        [type]: []
      };
      setFavorites(newFavorites);
      saveToStorage(newFavorites);
    }
  }, [favorites, saveToStorage]);

  // Context value
  const value = {
    favorites,
    addFavoriteVendor,
    addFavoriteSearch,
    addFavoritePackage,
    removeFavoriteVendor,
    removeFavoriteSearch,
    removeFavoritePackage,
    isVendorFavorite,
    isSearchFavorite,
    isPackageFavorite,
    exportFavorites,
    clearFavorites
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};