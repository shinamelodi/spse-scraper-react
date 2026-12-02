import React from 'react';
import { Button } from 'react-bootstrap';

const SimpleSPSEButton = ({ url, children, ...props }) => {
  const handleClick = () => {
    // Create form untuk POST request (bypass beberapa restrictions)
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/api/proxy/redirect';
    form.target = '_blank';
    
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'url';
    input.value = url;
    
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  return (
    <Button 
      onClick={handleClick}
      {...props}
    >
      {children || (
        <>
          <i className="fas fa-external-link-alt me-1"></i>
          Buka SPSE
        </>
      )}
    </Button>
  );
};

export default SimpleSPSEButton;