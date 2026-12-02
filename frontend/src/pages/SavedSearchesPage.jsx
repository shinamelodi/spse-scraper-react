import React, { useState, useEffect } from 'react';
import ApiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const SavedSearchesPage = () => {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetchSavedSearches();
  }, []);

  const fetchSavedSearches = async () => {
    try {
      const data = await ApiService.getSavedSearches();
      setSearches(data.data || []);
    } catch (error) {
      console.error('Error fetching saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSearch = async (id) => {
    if (window.confirm('Are you sure you want to delete this saved search?')) {
      try {
        await ApiService.deleteSavedSearch(id);
        setSearches(searches.filter(search => search.id !== id));
      } catch (error) {
        console.error('Error deleting search:', error);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading saved searches...</div>;
  }

  return (
    <div className="container mt-4">
      <h2>Saved Searches</h2>
      {searches.length === 0 ? (
        <div className="alert alert-info">
          <i className="fas fa-info-circle me-2"></i>
          No saved searches yet.
        </div>
      ) : (
        <div className="list-group">
          {searches.map(search => (
            <div key={search.id} className="list-group-item">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="mb-1">
                    <i className={`fas fa-${search.search_type === 'vendor' ? 'building' : 'box'} me-2`}></i>
                    {search.query}
                  </h5>
                  <small className="text-muted">
                    Type: {search.search_type} | 
                    Results: {search.result_count} | 
                    Saved: {new Date(search.created_at).toLocaleDateString()}
                  </small>
                </div>
                <div>
                  <button 
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => {
                      // Re-run search
                      if (search.search_type === 'vendor') {
                        window.location.href = `/vendor?q=${encodeURIComponent(search.query)}`;
                      } else {
                        window.location.href = `/package?q=${encodeURIComponent(search.query)}`;
                      }
                    }}
                  >
                    <i className="fas fa-redo me-1"></i> Run Again
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => deleteSearch(search.id)}
                  >
                    <i className="fas fa-trash me-1"></i> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedSearchesPage;