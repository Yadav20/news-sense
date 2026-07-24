import React from 'react';
import { Link } from 'react-router-dom';

const footerLinks = {
  company: {
    title: 'Company',
    links: [
      { name: 'About Us', url: '/about-us' },
      { name: 'Our Team', url: '/our-team' },
    ],
  },
  services: {
    title: 'Services',
    links: [
      // Removed: { name: 'Fact Checking', url: '/fake-news-detector' },
      { name: 'Article Summary', url: '/summarize' },       
      { name: 'Trending Topics', url: '/trending' },
    ],
  },
  legal: {
    title: 'Legal',
    links: [
      { name: 'Privacy Policy', url: '/privacy-policy' },
      { name: 'Terms of Service', url: '/terms-of-service' },
      { name: 'Cookie Policy', url: '/cookie-policy' },
      { name: 'Disclaimer', url: '/disclaimer' },
    ],
  },
};

const Footer = () => {
  return (
    // 1. Footer style: White background, black/gray text, strong top border
    <footer className="bg-white text-gray-900 py-10 border-t-2 border-black font-serif">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {Object.keys(footerLinks).map((section) => (
          <div key={section} className="border-b md:border-b-0 md:border-r border-gray-200 pb-6 md:pb-0 md:pr-8 last:border-r-0">
            {/* 2. Section titles: Bold, serif, black */}
            <h4 className="font-bold mb-4 text-lg">{footerLinks[section].title}</h4>
            <ul className="space-y-2">
              {footerLinks[section].links.map((link) => (
                <li key={link.name}>
                  {/* 3. Links: Regular gray text, hover black, no underline until hover */}
                  <Link to={link.url} className="text-gray-700 hover:text-black hover:underline text-sm">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      
      {/* 4. Copyright/Crest line: Centered, lighter text, sans-serif */}
      <div className="text-center mt-8 text-gray-500 text-xs font-sans border-t border-gray-200 pt-4">
        <h3 className="font-bold text-base mb-1 text-gray-800">NEWSENSE</h3>
        <p>A Project by KES Shroff College. All rights reserved.</p>
        <p>&copy; {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
};

export default Footer;


