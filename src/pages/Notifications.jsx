import React, { useState, useEffect } from 'react';
import { Bell, Mail, Smartphone, ArrowLeft, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

/**
 * Notifications component allows the user to configure their notification preferences
 * (Email vs. Push) for various types of content, and manage followed topics.
 */
const Notifications = () => {
  const navigate = useNavigate();
  // Access global user preferences and the update function
  const { preferences, updatePreferences } = useAuth();
  
  // Local state initialized with default notification settings
  const [notifications, setNotifications] = useState({
    dailySummary: { email: true, push: false },
    videoAlerts: { email: false, push: true },
    topicsFollowed: { email: true, push: true },
    breakingNews: { email: true, push: true },
    weeklyDigest: { email: true, push: false },
    savedItems: { email: false, push: true }
  });

  // Local state for topics the user is currently following
  const [followedTopics, setFollowedTopics] = useState([
    'Technology', 'AI & Machine Learning', 'Climate Change', 'Politics'
  ]);

  /**
   * Effect to load existing preferences from the AuthContext when available.
   */
  useEffect(() => {
    if (preferences?.notifications) {
      setNotifications(preferences.notifications);
    }
    // Assuming followedTopics is stored within preferences, you'd load it here too
    // if (preferences?.followedTopics) { setFollowedTopics(preferences.followedTopics); }
  }, [preferences]);

  // Configuration map for display titles and descriptions
  const notificationTypes = [
    {
      id: 'dailySummary',
      title: 'Daily summary',
      description: 'Get a personalized summary of top stories every morning'
    },
    {
      id: 'videoAlerts',
      title: 'Video alerts',
      description: 'Notifications when new videos are available in your interests'
    },
    // ... (rest of the notification type configurations)
  ];

  /**
   * Handles toggling the state of a specific notification method (email or push)
   * for a given notification type.
   */
  const handleNotificationChange = (type, method, value) => {
    setNotifications(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [method]: value // Toggle the boolean value (true/false)
      }
    }));
  };

  /**
   * Saves the updated local notification and followedTopics states back to the global
   * AuthContext preferences, triggering a server sync.
   */
  const handleSave = async () => {
    const newPreferences = {
      ...preferences, // Keep other preferences (theme, categories, etc.)
      notifications, // Overwrite the notifications object
      followedTopics // Include followed topics
    };
    
    await updatePreferences(newPreferences);
    toast.success('Preferences saved successfully!');
  };

  /**
   * Removes a selected topic from the followedTopics list.
   */
  const removeFollowedTopic = (topicToRemove) => {
    setFollowedTopics(prev => prev.filter(topic => topic !== topicToRemove));
  };

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header and Back Button */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/account')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4 font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Account</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900 border-b-2 border-black pb-1">Notification Settings</h1>
          <p className="text-gray-700 mt-2 font-sans">Choose how and when you want to receive updates</p>
        </div>

        <div className="space-y-6">
          
          {/* Notification Preferences Section */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center space-x-3 mb-6 border-b border-gray-200 pb-2">
              <Bell className="w-5 h-5 text-gray-900" />
              <h2 className="text-lg font-bold text-gray-900 font-serif">Notification Preferences</h2>
            </div>

            <div className="space-y-6">
              {notificationTypes.map((type) => (
                <div key={type.id} className="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-gray-900 font-serif">{type.title}</h3>
                      <p className="text-sm text-gray-700 font-sans mt-1">{type.description}</p>
                    </div>
                    
                    {/* Toggles (Email and Push) */}
                    <div className="flex items-center space-x-6 ml-6">
                      
                      {/* Email Toggle Group */}
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-700 font-sans">Email</span>
                        <button
                          onClick={() => handleNotificationChange(type.id, 'email', !notifications[type.id]?.email)}
                          // Monochromatic Toggle Style: Black background when ON
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 border ${
                            notifications[type.id]?.email ? 'bg-black border-black' : 'bg-gray-200 border-gray-400'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ${
                              notifications[type.id]?.email ? 'translate-x-4' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Push Toggle Group */}
                      <div className="flex items-center space-x-2">
                        <Smartphone className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-700 font-sans">Push</span>
                        <button
                          onClick={() => handleNotificationChange(type.id, 'push', !notifications[type.id]?.push)}
                          // Monochromatic Toggle Style: Black background when ON
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 border ${
                            notifications[type.id]?.push ? 'bg-black border-black' : 'bg-gray-200 border-gray-400'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ${
                              notifications[type.id]?.push ? 'translate-x-4' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Followed Topics Management Section */}
          <div className="bg-white border border-gray-300 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-200 pb-2 font-serif">Followed Topics</h2>
            
            <div className="space-y-4">
              {/* Display Current Topics */}
              <div className="flex flex-wrap gap-2">
                {followedTopics.map((topic) => (
                  <div
                    key={topic}
                    // Topic Tag Style: High contrast, bordered
                    className="flex items-center space-x-2 bg-gray-100 text-gray-800 border border-gray-400 px-3 py-1 rounded-none text-sm font-sans"
                  >
                    <span>{topic}</span>
                    {/* Remove Topic Button */}
                    <button
                      onClick={() => removeFollowedTopic(topic)}
                      className="text-gray-600 hover:text-red-600 transition-colors duration-200"
                    >
                      <X className='w-3 h-3'/>
                    </button>
                  </div>
                ))}
              </div>
              
              {/* Add Topic Link (Placeholder) */}
              <button className="text-black hover:text-gray-700 text-sm font-medium transition-colors duration-200 hover:underline font-sans">
                + Add more topics
              </button>
            </div>
          </div>

          {/* Save Button Container */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              // Save Button Style: High-contrast black fill
              className="bg-black text-white py-2 px-6 rounded-none hover:bg-gray-800 transition-colors duration-200 font-medium flex items-center space-x-2 font-sans border border-black"
            >
              <Save className="w-4 h-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Notifications;