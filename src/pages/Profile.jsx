import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Camera, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

/**
 * Profile component displays and allows editing of the user's personal details.
 * NOTE: This component uses mock default values and a simulated save function.
 * In a fully integrated app, it would pull real data from AuthContext.
 */
const Profile = () => {
  const navigate = useNavigate();
  // Access global user state (used here primarily for authentication check)
  const { user } = useAuth(); 
  
  // State to toggle between view and edit modes
  const [isEditing, setIsEditing] = useState(false);
  
  // Initialize react-hook-form with mock default values
  const { 
    register, 
    handleSubmit, 
    formState: { errors } 
  } = useForm({
    defaultValues: {
      fullName: 'Alex Johnson',
      username: 'alexj',
      email: 'alex@example.com', // Typically read-only for authentication
      bio: 'Passionate about technology and current events. Love staying informed with the latest news.',
      location: 'San Francisco, CA',
      website: 'https://alexjohnson.dev'
    }
  });

  /**
   * Handles form submission. Currently simulates an API call and success message.
   * In a real app, this would call updateProfile from useAuth().
   */
  const onSubmit = async (data) => {
    console.log("Submitting form data:", data);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    
    // In a real application, you would call: await updateProfile(data);
    
    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  // --- Render Logic ---

  // NOTE: In a real component, you would redirect if !user:
  /*
  if (!user) {
    navigate('/auth');
    return null;
  }
  */

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/account')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Account</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-2">Manage your personal information and public profile</p>
        </div>

        {/* Main Profile Form Card */}
        <div className="bg-white rounded-lg shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)}>
            
            {/* Profile Header (Avatar, Name, Edit/Save Buttons) */}
            <div className="border-b border-gray-200 px-6 py-6">
              <div className="flex items-center space-x-6">
                
                {/* Avatar and Edit Button */}
                <div className="relative">
                  <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center">
                    <User className="w-10 h-10 text-purple-600" />
                  </div>
                  {/* Camera Icon for Avatar Upload (Placeholder) */}
                  <button
                    type="button"
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors duration-200"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                
                {/* User Info Snapshot */}
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900">Alex Johnson</h2>
                  <p className="text-gray-500">@alexj</p>
                  <p className="text-sm text-gray-400 mt-1">Member since January 2024</p>
                </div>
                
                {/* Action Buttons (Edit / Cancel / Save) */}
                <div className="flex space-x-3">
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 font-medium"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)} // Simply toggles the state for now
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors duration-200 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 font-medium flex items-center space-x-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Form Fields */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Full Name Input */}
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    {...register('fullName', { required: 'Full name is required' })}
                    type="text"
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Username Input */}
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    {...register('username', { required: 'Username is required' })}
                    type="text"
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  {errors.username && (
                    <p className="mt-1 text-xs text-red-600">{errors.username.message}</p>
                  )}
                </div>

                {/* Email Input (Read Only) */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    disabled={true} // Email is usually read-only or requires a separate change flow
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                  )}
                </div>

                {/* Location Input */}
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    {...register('location')}
                    type="text"
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                </div>

                {/* Website Input (Spans both columns on medium screens and up) */}
                <div className="md:col-span-2">
                  <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    {...register('website')}
                    type="url"
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                </div>

                {/* Bio Textarea (Spans both columns on medium screens and up) */}
                <div className="md:col-span-2">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    {...register('bio')}
                    rows={4}
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 resize-none"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Profile;