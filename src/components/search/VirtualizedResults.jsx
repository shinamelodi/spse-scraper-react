// src/components/search/VirtualizedResults.jsx
import React from 'react';
import { FixedSizeList as List } from 'react-window';

const VirtualizedResults = ({ results }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      <ResultItem result={results[index]} />
    </div>
  );

  return (
    <List
      height={500}
      itemCount={results.length}
      itemSize={70}
      width="100%"
    >
      {Row}
    </List>
  );
};