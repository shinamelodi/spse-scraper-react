// src/components/common/VirtualTable.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Table } from 'react-bootstrap';

const VirtualTable = ({ data, rowHeight = 50, visibleRows = 10 }) => {
  const [startIndex, setStartIndex] = useState(0);
  const containerRef = useRef(null);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollTop = containerRef.current.scrollTop;
    const newStartIndex = Math.floor(scrollTop / rowHeight);
    setStartIndex(newStartIndex);
  };

  const visibleData = data.slice(startIndex, startIndex + visibleRows);
  const totalHeight = data.length * rowHeight;
  const offsetY = startIndex * rowHeight;

  return (
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      style={{ 
        height: `${visibleRows * rowHeight}px`, 
        overflow: 'auto',
        position: 'relative'
      }}
    >
      <div style={{ height: `${totalHeight}px` }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          <Table striped hover>
            <tbody>
              {visibleData.map((row, index) => (
                <tr key={startIndex + index} style={{ height: `${rowHeight}px` }}>
                  {/* Render row data */}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};