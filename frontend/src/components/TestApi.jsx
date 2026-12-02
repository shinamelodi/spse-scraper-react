// src/components/TestApi.jsx (temporary)
import React, { useState } from 'react';
import { searchVendor, searchPaket } from '../services/api';

const TestApi = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testVendorSearch = async () => {
    setLoading(true);
    try {
      const data = await searchVendor('Adhi Karya', '2026', 'pu');
      setResult(data);
      console.log('Test result:', data);
    } catch (error) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Test API Endpoint</h3>
      <button onClick={testVendorSearch} disabled={loading}>
        {loading ? 'Testing...' : 'Test Vendor Search'}
      </button>
      
      {result && (
        <div style={{ marginTop: '20px' }}>
          <h4>Result:</h4>
          <pre style={{ 
            background: '#f5f5f5', 
            padding: '10px', 
            overflow: 'auto',
            maxHeight: '300px'
          }}>
            {JSON.stringify(result, null, 2)}
          </pre>
          
          {result.success && (
            <div>
              <p>✅ API Success!</p>
              <p>Data Type: {result.isDemoData ? 'Demo' : 'Real'}</p>
              <p>Total Results: {result.total}</p>
              <p>Message: {result.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TestApi;