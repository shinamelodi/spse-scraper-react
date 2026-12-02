# backend/services/recommendation_service.py
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from models import SearchHistory, Package
from typing import List, Dict, Any

class RecommendationService:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(stop_words='indonesian')
        self.package_cache = {}
    
    def get_user_recommendations(self, user_id: int, limit: int = 10) -> List[Dict]:
        """Get personalized recommendations for user"""
        # Get user search history
        search_history = SearchHistory.query.filter_by(user_id=user_id).all()
        
        if not search_history:
            return self.get_popular_packages(limit)
        
        # Extract user preferences
        user_keywords = self._extract_keywords_from_history(search_history)
        
        # Get all packages
        packages = Package.query.all()
        
        # Calculate similarity scores
        recommendations = self._calculate_similarity(user_keywords, packages)
        
        # Sort and return top recommendations
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        return recommendations[:limit]
    
    def get_similar_packages(self, package_id: int, limit: int = 5) -> List[Dict]:
        """Find similar packages based on content"""
        package = Package.query.get(package_id)
        if not package:
            return []
        
        # Get all packages
        all_packages = Package.query.filter(Package.id != package_id).all()
        
        # Calculate similarity based on package content
        similarities = []
        for other in all_packages:
            similarity = self._calculate_package_similarity(package, other)
            similarities.append({
                'package': other,
                'similarity': similarity
            })
        
        similarities.sort(key=lambda x: x['similarity'], reverse=True)
        return [s['package'].to_dict() for s in similarities[:limit]]
    
    def _extract_keywords_from_history(self, history: List) -> List[str]:
        """Extract keywords from user search history"""
        keywords = []
        for search in history:
            if search.params.get('keyword'):
                keywords.append(search.params['keyword'])
            if search.params.get('instansi'):
                keywords.append(search.params['instansi'])
        return keywords
    
    def _calculate_similarity(self, user_keywords: List[str], packages: List) -> List[Dict]:
        """Calculate similarity between user keywords and packages"""
        recommendations = []
        
        # Combine all text for TF-IDF
        all_texts = user_keywords + [p.to_text() for p in packages]
        tfidf_matrix = self.vectorizer.fit_transform(all_texts)
        
        # Calculate similarity between user and packages
        user_vector = tfidf_matrix[:len(user_keywords)].mean(axis=0)
        package_vectors = tfidf_matrix[len(user_keywords):]
        
        similarities = cosine_similarity(user_vector, package_vectors)[0]
        
        for package, score in zip(packages, similarities):
            recommendations.append({
                'package': package.to_dict(),
                'score': float(score)
            })
        
        return recommendations
    
    def get_popular_packages(self, limit: int = 10) -> List[Dict]:
        """Get most popular packages based on views/search count"""
        # Implementation for popular packages
        packages = Package.query.order_by(Package.view_count.desc()).limit(limit).all()
        return [p.to_dict() for p in packages]
    
    def _calculate_package_similarity(self, package1, package2) -> float:
        """Calculate similarity between two packages"""
        # Simple text-based similarity
        text1 = package1.to_text()
        text2 = package2.to_text()
        
        tfidf = self.vectorizer.fit_transform([text1, text2])
        similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        
        return float(similarity)