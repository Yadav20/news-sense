import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AboutUs = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">About Us</h1>
        <p className="text-gray-700 text-lg mb-4">
          Welcome to our platform. Our mission is to provide reliable, up-to-date news analysis, fact checking, and summaries to keep you informed.
        </p>
        <p className="text-gray-700 text-lg">
          We are passionate about delivering trustworthy content and helping users navigate the information world with confidence.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
