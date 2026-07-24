import React, { useState, useEffect } from "react";
import { X, Save, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

/**
 * PersonalizationModal allows users (both authenticated and guests) to select
 * categories of interest for feed personalization. Preferences are saved to the
 * user account or locally via localStorage.
 *
 * @param {boolean} isOpen - Controls the visibility of the modal.
 * @param {function} onClose - Function to close the modal.
 */
const PersonalizationModal = ({ isOpen, onClose }) => {
  // Access user data and preference functions from AuthContext
  const { user, preferences, updatePreferences } = useAuth();
  
  // State for the categories currently selected by the user in the modal
  const [selectedCategories, setSelectedCategories] = useState([]);
  
  // State to manage the loading/saving animation and disable buttons
  const [isLoading, setIsLoading] = useState(false);

  // List of all available categories/topics for selection
  const availableCategories = [
    "Technology",
    "Science",
    "Politics",
    "Sports",
    "Entertainment",
    "Environment",
    "Business",
    "Health",
    "World News",
    "Local News",
    "AI & Machine Learning",
    "Climate Change",
    "Space",
    "Medicine",
    "Finance",
    "Startups",
    "Gaming",
    "Movies",
    "Music",
    "Food",
  ];

  /**
   * Effect to load existing preferences when the modal opens or user/preferences change.
   * Prioritizes authenticated user preferences, falls back to local storage for guests.
   */
  useEffect(() => {
    // 1. Check for logged-in user preferences
    if (user && preferences?.categories) {
      setSelectedCategories(preferences.categories);
    } else {
      // 2. Fallback to guest preferences stored in localStorage
      const stored = localStorage.getItem("guestPreferences");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setSelectedCategories(parsed.categories || []);
        } catch (e) {
          console.error("Failed to parse guest preferences:", e);
        }
      }
    }
  }, [user, preferences]);

  /**
   * Toggles the selection status of a category.
   * @param {string} category - The category name to toggle.
   */
  const toggleCategory = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category) // Remove category
        : [...prev, category] // Add category
    );
  };

  /**
   * Handles saving the new category selections. Uses optimistic updates for responsiveness.
   */
  const handleSave = async () => {
    setIsLoading(true);

    const newPreferences = {
      ...preferences, // Keep existing non-category preferences
      categories: selectedCategories,
    };

    try {
      // 1. Optimistic UI update: Update the app's context state immediately for responsiveness
      updatePreferences(newPreferences);

      if (user) {
        // 2. Authenticated User: Save to backend (implicitly handled by updatePreferences context function)
        // We also clear any old guest preferences
        localStorage.removeItem("guestPreferences");
        toast.success("Preferences saved to your account!");
      } else {
        // 3. Guest User: Save to local storage
        const guestPrefs = {
          ...JSON.parse(localStorage.getItem("guestPreferences") || "{}"),
          categories: selectedCategories,
        };
        localStorage.setItem("guestPreferences", JSON.stringify(guestPrefs));
        toast.success("Preferences saved locally!");
      }

      // Close the modal immediately after successful optimistic update
      onClose();

      // Note: The context's updatePreferences function is expected to handle the actual
      // async backend (e.g., Supabase/Firestore) sync in the background.

    } catch (error) {
      console.error("Preference save error:", error);
      toast.error("Failed to save preferences.");
      // Optional: Revert optimistic update here if critical API failure occurs
    } finally {
      setIsLoading(false);
    }
  };

  // Do not render if the modal is not open
  if (!isOpen) return null;

  return (
    // Modal Backdrop
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {/* Modal Content Container */}
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Personalize Your Feed
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body (Scrollable) */}
        <div className="p-6 overflow-y-auto max-h-96">
          <p className="text-gray-600 mb-6">
            Select topics you’re interested in to get personalized news
            recommendations.
          </p>

          {/* Category Selection Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {availableCategories.map((category) => (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                // Dynamic styling based on whether the category is selected
                className={`p-3 rounded-lg border-2 text-sm font-medium transition-all duration-200 ${
                  selectedCategories.includes(category)
                    ? "border-purple-500 bg-purple-50 text-purple-700" // Selected style
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300" // Default style
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Summary and status bar */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Selected:</strong> {selectedCategories.length} categories
            </p>
            <p className="text-xs text-blue-600 mt-1">
              {user
                ? "These will be synced to your account."
                : "These will be saved locally until you sign up."}
            </p>
          </div>
        </div>

        {/* Footer with Actions */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors duration-200"
          >
            Cancel
          </button>
          
          {/* Save Button (shows spinner while loading) */}
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50 flex items-center space-x-2"
          >
            {isLoading ? (
              // Loading state: Spinner and 'Saving...' text
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              // Default state: Save icon and text
              <>
                <Save className="w-4 h-4" />
                <span>Save Preferences</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PersonalizationModal;
