import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Bell, Bookmark, CreditCard, LogOut, Settings, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * Account component serves as the central hub for user management.
 * It displays user profile information, provides profile editing functionality,
 * and links to other account management sections.
 */
const Account = () => {
  // Access global user state and functions from AuthContext
  const { user, profile, savedArticles, signOut, updateProfile, unsaveArticle } = useAuth();
  const navigate = useNavigate();

  // State to hold form data for profile editing
  const [formData, setFormData] = useState({
    name: '',
    username: ''
  });
  // State to toggle between view mode and edit mode for the profile
  const [isEditing, setIsEditing] = useState(false);

  /**
   * Effect to populate the form fields when the user's profile data loads.
   */
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.full_name || '',
        username: profile.username || ''
      });
    }
  }, [profile]);

  // Configuration for the main navigation menu items in the sidebar
  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User, path: '/account' },
    { id: 'security', label: 'Security', icon: Shield, path: '/account/security' },
    { id: 'notifications', label: 'Notifications', icon: Bell, path: '/account/notifications' },
    { id: 'saved', label: 'Saved items', icon: Bookmark, path: '/account/saved' },
    { id: 'billing', label: 'Billing', icon: CreditCard, path: '/account/billing' },
    { id: 'signout', label: 'Sign out', icon: LogOut, action: 'signout' }
  ];

  /**
   * Handles navigation or sign-out action when a sidebar menu item is clicked.
   */
  const handleMenuClick = async (item) => {
    if (item.action === 'signout') {
      // Redirect to sign-out page, where signOut() should be handled to ensure proper cleanup
      navigate('/signout');
    } else {
      // Navigate to the specified account section path
      if (item.id !== 'profile') {
        navigate(item.path);
      }
    }
  };


  /**
   * Updates local form state as the user types.
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  /**
   * Submits the updated profile data to the database via AuthContext.
   */
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      full_name: formData.name,
      username: formData.username
    });
    setIsEditing(false); // Switch back to view mode
  };

  /**
   * Cancels the editing process and resets form data to current profile values.
   */
  const handleCancel = () => {
    setIsEditing(false);
    if (profile) {
      // Reset form data using the data currently loaded in the profile state
      setFormData({
        name: profile.full_name || '',
        username: profile.username || ''
      });
    }
  };

  // Redirects unauthenticated users to the auth page
  if (!user) {
    navigate('/auth');
    return null;
  }

  // --- Derived User Data for Display ---
  const userEmail = user?.email || '';
  const userName = profile?.full_name || userEmail.split('@')[0];
  // Calculate the first initial for the avatar
  const initial = userName ? userName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Sidebar - User Info and Navigation Menu */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 p-6 sticky top-24">
              {/* User Info Header */}
              <div className="text-center mb-6 border-b border-gray-200 pb-4">
                {/* User Avatar (Initial) */}
                <div className="w-16 h-16 bg-white border border-black rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-gray-900 font-sans">{initial}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 font-serif">{userName}</h3>
                <p className="text-sm text-gray-500 font-sans">{userEmail}</p>
              </div>

              {/* Menu Items Navigation */}
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuClick(item)}
                      // Dynamic styling based on active state (Profile) and action (Sign Out)
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-none text-sm font-medium transition-colors duration-200 ${
                        item.id === 'profile' 
                          ? 'bg-gray-200 text-gray-900 font-bold' 
                          : item.action === 'signout' 
                            ? 'text-red-600 hover:bg-red-50' 
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' 
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.action !== 'signout' && (
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content - Settings Sections */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-black">
              
              {/* Main Header */}
              <div className="border-b border-gray-400 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white border border-black rounded-full flex items-center justify-center">
                      <Settings className="w-5 h-5 text-gray-900" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-gray-900 font-serif">Account Settings</h1>
                      <p className="text-sm text-gray-500 font-sans">Manage your profile, preferences, and privacy</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Grid (Profile, Security, Notifications, Billing) */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Profile Editing Section */}
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 font-serif">Profile</h2>
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          className="mt-1 block w-full rounded-none border border-gray-400 shadow-none focus:border-black focus:ring-black sm:text-sm p-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">Username</label>
                        <input
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          className="mt-1 block w-full rounded-none border border-gray-400 shadow-none focus:border-black focus:ring-black sm:text-sm p-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">Email</label>
                        <input
                          type="email"
                          name="email"
                          value={userEmail}
                          disabled
                          className="mt-1 block w-full rounded-none border border-gray-300 bg-gray-100 shadow-none sm:text-sm p-2"
                        />
                      </div>
                      <div className="flex space-x-2">
                        {isEditing ? (
                          <>
                            {/* Save Button (Visible during editing) */}
                            <button
                              type="submit"
                              className="px-4 py-2 text-sm font-medium text-white bg-black rounded-none hover:bg-gray-800 transition-colors duration-200 font-sans"
                            >
                              Save Changes
                            </button>
                            {/* Cancel Button (Visible during editing) */}
                            <button
                              type="button"
                              onClick={handleCancel}
                              className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-400 bg-white rounded-none hover:bg-gray-100 transition-colors duration-200 font-sans"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          // Edit Button (Visible in view mode)
                          <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline font-sans"
                          >
                            Edit profile
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Security Summary Section (Static for this view) */}
                  <div className="pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 font-serif">Security</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">Password</span>
                        <button className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline font-sans">
                          Change
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">Two-factor auth</span>
                        <span className="text-sm text-gray-500 font-sans">Off</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">API access</span>
                        <span className="text-sm text-gray-500 font-sans">Disabled</span>
                      </div>
                    </div>
                  </div>

                  {/* Notifications Summary Section (Static for this view) */}
                  <div className="pt-4 border-t border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 font-serif">Notifications</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">Daily summary</span>
                        <span className="text-sm text-gray-500 font-sans">Email</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">Video alerts</span>
                        <span className="text-sm text-gray-500 font-sans">Push</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 font-sans">Topics followed</span>
                        <button className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline font-sans">
                          Manage
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Billing Summary Section (Static for this view) */}
                  <div className="pt-4 border-t border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 font-serif">Billing</h2>
                    <div className="space-y-4">
                      <div>
                        <span className="text-sm font-medium text-gray-700 font-sans">Plan: Free</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700 font-sans">Next charge: —</span>
                      </div>
                      <button className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline font-sans">
                        View history
                      </button>
                    </div>
                  </div>
                </div>

                {/* Saved Items Section */}
                <div className="mt-8 border-t border-gray-200 pt-4">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 font-serif">Saved items</h2>
                  <div className="space-y-3">
                    {savedArticles && savedArticles.length > 0 ? (
                      savedArticles.map(article => (
                        <div key={article.id} className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200">
                          <span className="text-sm font-medium text-gray-900 font-serif">{article.title}</span>
                          <div className="flex space-x-2 font-sans">
                            {/* Link to article URL */}
                            <a
                              href={article.article_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline"
                            >
                              Open
                            </a>
                            {/* Unsave Button */}
                            <button
                              onClick={() => unsaveArticle(article.article_url)}
                              className="text-gray-500 hover:text-red-600 transition-colors duration-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm font-sans">You have no saved items yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Account;