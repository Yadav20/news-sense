#!/usr/bin/env python3
"""
Fallback news scraper for NewsSense
Uses requests + BeautifulSoup to scrape news from sources not covered by NewsAPI

Usage:
    python scripts/scrape_fallback.py --source bbc --category tech
    python scripts/scrape_fallback.py --url "https://example.com/article"

Requirements:
    pip install requests beautifulsoup4 python-dateutil
"""

import requests
from bs4 import BeautifulSoup
import json
import argparse
from datetime import datetime
from dateutil import parser as date_parser
import re

class NewsScraper:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    def scrape_bbc(self, category='technology'):
        """Scrape BBC News"""
        try:
            url = f'https://www.bbc.com/news/{category}'
            response = self.session.get(url)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            articles = []
            for article in soup.find_all('div', {'data-testid': 'liverpool-card'}):
                try:
                    title_elem = article.find('h2')
                    if not title_elem:
                        continue
                    
                    title = title_elem.get_text().strip()
                    link_elem = article.find('a')
                    url = 'https://www.bbc.com' + link_elem['href'] if link_elem else ''
                    
                    desc_elem = article.find('p')
                    description = desc_elem.get_text().strip() if desc_elem else ''
                    
                    img_elem = article.find('img')
                    image_url = img_elem['src'] if img_elem else ''
                    
                    articles.append({
                        'title': title,
                        'description': description,
                        'url': url,
                        'urlToImage': image_url,
                        'source': {'name': 'BBC News'},
                        'publishedAt': datetime.now().isoformat(),
                        'content': description
                    })
                except Exception as e:
                    print(f"Error parsing article: {e}")
                    continue
            
            return articles[:25]  # Limit to 25 articles
        except Exception as e:
            print(f"Error scraping BBC: {e}")
            return []
    
    def scrape_article_content(self, url):
        """Scrape full article content from URL"""
        try:
            response = self.session.get(url)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Common article content selectors
            content_selectors = [
                'article',
                '.article-content',
                '.post-content',
                '.entry-content',
                '[data-testid="article-content"]',
                '.story-body'
            ]
            
            content = ''
            for selector in content_selectors:
                content_elem = soup.select_one(selector)
                if content_elem:
                    # Remove script and style elements
                    for script in content_elem(["script", "style"]):
                        script.decompose()
                    content = content_elem.get_text().strip()
                    break
            
            # Fallback to paragraphs
            if not content:
                paragraphs = soup.find_all('p')
                content = ' '.join([p.get_text().strip() for p in paragraphs[:5]])
            
            return content
        except Exception as e:
            print(f"Error scraping article content: {e}")
            return ''

def main():
    parser = argparse.ArgumentParser(description='Fallback news scraper')
    parser.add_argument('--source', default='bbc', help='News source to scrape')
    parser.add_argument('--category', default='technology', help='News category')
    parser.add_argument('--url', help='Specific article URL to scrape')
    parser.add_argument('--output', help='Output JSON file')
    
    args = parser.parse_args()
    scraper = NewsScraper()
    
    if args.url:
        # Scrape specific article
        content = scraper.scrape_article_content(args.url)
        result = {
            'url': args.url,
            'content': content,
            'scraped_at': datetime.now().isoformat()
        }
    else:
        # Scrape news feed
        if args.source == 'bbc':
            articles = scraper.scrape_bbc(args.category)
        else:
            print(f"Source '{args.source}' not supported yet")
            return
        
        result = {
            'status': 'ok',
            'articles': articles,
            'totalResults': len(articles),
            'source': args.source,
            'category': args.category,
            'scraped_at': datetime.now().isoformat()
        }
    
    if args.output:
        with open(args.output, 'w') as f:
            json.dump(result, f, indent=2)
        print(f"Results saved to {args.output}")
    else:
        print(json.dumps(result, indent=2))

if __name__ == '__main__':
    main()