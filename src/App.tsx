import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Tech from './pages/Tech';
import Environment from './pages/Environment';
import Science from './pages/Science';
import Politics from './pages/Politics';
import Sports from './pages/Sports';
import World from './pages/World';
import Entertainment from './pages/Entertainment';
import Account from './pages/Account';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Security from './pages/Security';
import Notifications from './pages/Notifications';
import SavedItems from './pages/SavedItems';
import Billing from './pages/Billing';
import Summarize from './pages/Summarize';
import ArticlePage from './components/ArticlePage';
import AboutUs from './pages/AboutUs';
import OurTeam from './pages/OurTeam';
import Trending from './pages/Trending';
import LegalPage from './pages/LegalPage'; 
import SignOut from "./pages/SignOut";
import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tech" element={<Tech />} />
            <Route path="/environment" element={<Environment />} />
            <Route path="/science" element={<Science />} />
            <Route path="/politics" element={<Politics />} />
            <Route path="/sports" element={<Sports />} />
            <Route path="/world" element={<World />} />
            <Route path="/entertainment" element={<Entertainment />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/profile" element={<Profile />} />
            <Route path="/account/security" element={<Security />} />
            <Route path="/account/notifications" element={<Notifications />} />
            <Route path="/account/saved" element={<SavedItems />} />
            <Route path="/account/billing" element={<Billing />} />
            <Route path="/summarize" element={<Summarize />} />
            <Route path="/article/:articleId" element={<ArticlePage />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/our-team" element={<OurTeam />} />
            <Route path="/summarize" element={<Summarize />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/privacy-policy" element={<LegalPage page="privacy-policy" />} />
            <Route path="/terms-of-service" element={<LegalPage page="terms-of-service" />} />
            <Route path="/cookie-policy" element={<LegalPage page="cookie-policy" />} />
            <Route path="/disclaimer" element={<LegalPage page="disclaimer" />} />
            <Route path="/signout" element={<SignOut />} />
            <Route path="/saved-items" element={<SavedItems />} />

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
