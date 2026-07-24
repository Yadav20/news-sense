import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const legalContent = {
  "privacy-policy": {
    title: "Privacy Policy",
    content: `
We value your privacy and are committed to protecting your personal information. 
We only collect data necessary for providing our services and never share your information with third parties without your consent. 
Cookies are used to enhance user experience and track usage anonymously.
    `
  },
  "terms-of-service": {
    title: "Terms of Service",
    content: `
By using our website, you agree to our terms and conditions. 
You must not misuse the site, post harmful content, or infringe on intellectual property rights. 
We reserve the right to update these terms at any time.
    `
  },
  "cookie-policy": {
    title: "Cookie Policy",
    content: `
Our website uses cookies to improve user experience, analyze traffic, and customize content. 
Cookies are small text files stored on your device. You can disable cookies in your browser settings, but some features may not work.
    `
  },
  "disclaimer": {
    title: "Disclaimer",
    content: `
The information on this website is for general informational purposes only. 
We do not guarantee accuracy, completeness, or timeliness of content. 
Use of this site is at your own risk.
    `
  }
};

const LegalPage = ({ page }) => {
  const { title, content } = legalContent[page] || { title: "Legal", content: "Content not available." };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">{title}</h1>
        <p className="text-gray-700 whitespace-pre-line">{content}</p>
      </main>
      <Footer />
    </div>
  );
};

export default LegalPage;
