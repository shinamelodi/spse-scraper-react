"""
Scrapers package
"""
from .base_scraper import BaseScraper
from .spse_paket_scraper import SPSEPaketScraper
from .spse_rekanan_scraper import SPSERekananScraper
from .multi_lpse_scraper import MultiLPSEScraper
from .lpjk_sbu_scraper import LPJKSBUScraper

__all__ = [
    'BaseScraper',
    'SPSEPaketScraper',
    'SPSERekananScraper',
    'MultiLPSEScraper',
    'LPJKSBUScraper'
]