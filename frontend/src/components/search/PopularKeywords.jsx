// components/search/PopularKeywords.jsx
import React from 'react';
import { Card, Button, Row, Col } from 'react-bootstrap';
import { KEYWORD_EXAMPLES } from '../../utils/constants';
import { useSearch } from '../../contexts/SearchContext';
import { useSearch as useSearchHook } from '../../hooks/useSearch';

const PopularKeywords = () => {
  const { setKeyword } = useSearch();
  const { performSearch } = useSearchHook();

  const handleKeywordClick = (keyword) => {
    setKeyword(keyword);
    setTimeout(() => performSearch(), 100);
  };

  return (
    <Card className="mt-4">
      <Card.Body>
        <Card.Title>
          <i className="fas fa-star me-2"></i>
          Kata Kunci Populer
        </Card.Title>
        <Row>
          {KEYWORD_EXAMPLES.map(keyword => (
            <Col key={keyword} sm={6} md={4} lg={3} className="mb-2">
              <Button 
                variant="outline-success" 
                className="w-100"
                onClick={() => handleKeywordClick(keyword)}
              >
                <i className="fas fa-hashtag me-1"></i>
                {keyword}
              </Button>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
};

export default PopularKeywords;