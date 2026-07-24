import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * SignOutPage component acts as a confirmation screen for the user before signing out.
 * It handles the sign-out process via the AuthContext and redirects upon completion.
 */
const SignOutPage = () => {
  const navigate = useNavigate();
  // Access the global signOut function from the AuthContext
  const { signOut } = useAuth();

  /**
   * Executes the global sign out function and redirects the user upon successful sign out.
   */
  const handleSignOut = async () => {
    try {
      await signOut();
      // Redirect to the login/auth page or homepage after successful sign out
      navigate("/auth"); 
    } catch (error) {
      console.error("Sign-out failed:", error);
      alert("Error signing out. Please try again.");
    }
  };

  /**
   * Cancels the sign-out process and returns the user to the account page.
   */
  const handleCancel = () => {
    // Navigate back to the main account management page
    navigate("/account"); 
  };

  return (
    // Base layout: Centered content on a white background
    <div className="min-h-screen flex items-center justify-center bg-white px-4 font-serif">
      {/* Confirmation Modal/Card: High contrast styling with sharp black border */}
      <div className="bg-white p-8 border border-black max-w-md w-full text-center">
        <div className="flex justify-center mb-4">
          {/* Logout Icon Display: Uses a red icon to signal a final, destructive action */}
          <div className="w-16 h-16 rounded-full border border-black bg-white flex items-center justify-center">
            <LogOut className="w-8 h-8 text-red-600" />
          </div>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-2 font-serif">Sign Out</h2>
        <p className="text-gray-700 mb-6 font-sans">
          Are you sure you want to sign out from your account?
        </p>
        
        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={handleCancel}
            // Cancel Button: Secondary action, high-contrast border
            className="px-5 py-2 rounded-none border border-gray-400 bg-white text-gray-700 hover:bg-gray-100 transition font-sans"
          >
            Cancel
          </button>
          <button
            onClick={handleSignOut}
            // Sign Out Button: Primary action, uses a strong red color
            className="px-5 py-2 rounded-none bg-red-600 text-white hover:bg-red-700 transition font-sans"
          >
            Yes, Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignOutPage;
