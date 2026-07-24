import React, { useState } from 'react';
import { Menu, X, User, Settings, LogOut, ChevronDown, Bookmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * Navbar component provides site navigation, branding, and user authentication controls.
 * It features separate desktop and mobile layouts, and a dropdown for logged-in users.
 */
const Navbar = () => {
  // Hooks for navigation and authentication context
  const navigate = useNavigate();
  const { user, signOut } = useAuth(); // 'user' object determines logged-in status
  
  // State for toggling mobile menu and user dropdown
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  /**
   * Handles the user sign-out process.
   */
  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/sign-out'); // Navigate to a sign-out confirmation page or home
    } catch (error) {
      toast.error('Error signing out');
    }
  };

  // Configuration for main navigation links
  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Tech', path: '/tech' },
    { name: 'Environment', path: '/environment' },
    { name: 'Science', path: '/science' },
    { name: 'Politics', path: '/politics' },
    { name: 'Sports', path: '/sports' },
    { name: 'World', path: '/world' },
    { name: 'Entertainment', path: '/entertainment' },
    { name: 'Detector', path: '/fake-news-detector' },
  ];

  return (
    // Main navigation container: Sticky, high-contrast, black border
    <nav className="bg-white border-b border-black sticky top-0 z-50 font-serif">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12 lg:h-14">
          
          {/* Logo/Branding */}
          <div className="flex items-center">
            <button
              onClick={() => navigate('/')}
              // Logo styling: Uppercase, bold, high-contrast text
              className="text-xl font-bold text-gray-900 uppercase tracking-tight transition-colors duration-200"
            >
              NewsSense
            </button>
          </div>

          {/* Desktop Category Navigation Links */}
          <div className="hidden lg:flex items-center space-x-6">
            {/* Display a subset of the main category links */}
            {navLinks.slice(1, 8).map((link) => (
              <button
                key={link.name}
                onClick={() => navigate(link.path)}
                // Link styling: Subtle hover with a black bottom border
                className="text-gray-700 hover:text-gray-900 font-medium text-sm transition-colors duration-200 pb-1 hover:border-b-2 hover:border-black"
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* User Actions (Desktop/Mobile) */}
          <div className="flex items-center space-x-4">
            {user ? (
              // Logged-in user dropdown menu
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  // User button: Icon/text indicator for the dropdown
                  className="flex items-center space-x-2 text-gray-700 hover:text-black transition-colors duration-200"
                >
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center border border-gray-400">
                    <User className="w-4 h-4 text-gray-900" />
                  </div>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isUserMenuOpen && (
                  // Dropdown Menu Content
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-none shadow-lg py-1 z-50 border border-black">
                    {/* Account Settings Link */}
                    <button
                      onClick={() => {
                        navigate('/account');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-serif"
                    >
                      <Settings className="w-4 h-4 mr-3 text-gray-700" />
                      Account Settings
                    </button>

                    {/* Saved Items Link */}
                    <button
                      onClick={() => {
                        navigate('/saved-items');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-serif"
                    >
                      <Bookmark className="w-4 h-4 mr-3 text-gray-700" />
                      Saved Items
                    </button>

                    <hr className="my-1 border-gray-200" />

                    {/* Sign Out Button (highlighted in red for caution) */}
                    <button
                      onClick={() => {
                        handleSignOut();
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-serif"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Not logged-in: Sign In/Account button
              <button
                onClick={() => navigate('/auth')}
                // Button styling: Black border and text, inverting on hover
                className="border border-black text-black px-3 py-1 rounded-none hover:bg-black hover:text-white font-medium text-sm transition-colors duration-200"
              >
                Account
              </button>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              // Only visible on small screens (lg:hidden)
              className="lg:hidden p-2 rounded-md text-gray-700 hover:text-black hover:bg-gray-100 transition-colors duration-200"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Full-Screen Menu Content */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4">
            <div className="space-y-1">
              {/* Primary Nav Links */}
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => {
                    navigate(link.path);
                    setIsMenuOpen(false); // Close menu on navigation
                  }}
                  className="block w-full text-left px-3 py-2 text-gray-700 hover:text-black font-medium transition-colors duration-200"
                >
                  {link.name}
                </button>
              ))}

              {/* Mobile Auth Links (conditional) */}
              {user ? (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  {/* Saved Items for logged-in user */}
                  <button
                    onClick={() => {
                      navigate('/saved-items');
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-gray-700 hover:text-black font-medium transition-colors duration-200"
                  >
                    Saved Items
                  </button>
                  {/* Sign Out button */}
                  <button
                    onClick={() => {
                      handleSignOut();
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                // Sign In button for guests
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <button
                    onClick={() => {
                      navigate('/auth');
                      setIsMenuOpen(false);
                    }}
                    // Styling for mobile sign-in button
                    className="block w-full border border-black text-black px-3 py-2 rounded-none hover:bg-black hover:text-white font-medium transition-colors duration-200"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Overlay to close user menu when clicking outside */}
        {isUserMenuOpen && (
          <div
            className="fixed inset-0 z-40" // Z-40 places it below the user menu (z-50)
            onClick={() => setIsUserMenuOpen(false)}
          />
        )}
      </div>
    </nav>
  );
};

export default Navbar;
