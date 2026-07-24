import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Shield,
  Key,
  Smartphone,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertTriangle,
  Save,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";

/**
 * Security component allows the user to manage account security features,
 * including password changes, two-factor authentication toggling, and API access.
 */
const Security = () => {
  const navigate = useNavigate();
  // State for visibility of password fields
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  // State for feature toggles (simulated status)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [apiAccessEnabled, setApiAccessEnabled] = useState(false);

  // Initialize react-hook-form for efficient form validation
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch, // Used to watch the newPassword field for comparison validation
  } = useForm();

  // Watch the newPassword field to use its value in the confirmPassword validation rule
  const newPassword = watch("newPassword");

  /**
   * Handles the password change form submission.
   * NOTE: In a real app, this would call a secure auth service method (e.g., supabase.auth.updateUser).
   */
  const onPasswordSubmit = async (data) => {
    console.log("Password change submitted:", data);
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success("Password updated successfully!");
  };

  /**
   * Toggles the Two-Factor Authentication status (simulated).
   */
  const toggleTwoFactor = () => {
    setTwoFactorEnabled(!twoFactorEnabled);
    toast.success(
      twoFactorEnabled
        ? "Two-factor authentication disabled"
        : "Two-factor authentication enabled"
    );
  };

  /**
   * Toggles the API Access status (simulated).
   */
  const toggleApiAccess = () => {
    setApiAccessEnabled(!apiAccessEnabled);
    toast.success(
      apiAccessEnabled ? "API access disabled" : "API access enabled"
    );
  };

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header and Navigation */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/account")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4 font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Account</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900 border-b-2 border-black pb-1">
            Security Settings
          </h1>
          <p className="text-gray-700 mt-2 font-sans">
            Manage your account security and authentication methods
          </p>
        </div>

        <div className="space-y-6">
          
          {/* Change Password Section */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center space-x-3 mb-6 border-b border-gray-200 pb-2">
              <Key className="w-5 h-5 text-gray-900" />
              <h2 className="text-lg font-bold text-gray-900 font-serif">
                Change Password
              </h2>
            </div>

            <form onSubmit={handleSubmit(onPasswordSubmit)} className="space-y-4">
              
              {/* Current Password Input */}
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-sm font-medium text-gray-700 mb-1 font-sans"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    {...register("currentPassword", {
                      required: "Current password is required",
                    })}
                    type={showCurrentPassword ? "text" : "password"}
                    // Styling: Sharp corners, focus ring to black
                    className="w-full px-3 py-2 pr-10 border border-gray-400 rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                    placeholder="Enter current password"
                  />
                  {/* Toggle button to show/hide password */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="mt-1 text-xs text-red-600 font-sans">
                    {errors.currentPassword.message}
                  </p>
                )}
              </div>

              {/* New Password Input */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-sm font-medium text-gray-700 mb-1 font-sans"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    {...register("newPassword", {
                      required: "New password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                    type={showNewPassword ? "text" : "password"}
                    className="w-full px-3 py-2 pr-10 border border-gray-400 rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                    placeholder="Enter new password"
                  />
                  {/* Toggle button to show/hide password */}
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600 font-sans">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              {/* Confirm New Password Input */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-1 font-sans"
                >
                  Confirm New Password
                </label>
                <input
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    // Custom validation rule: check if value matches the watched newPassword
                    validate: (value) =>
                      value === newPassword || "Passwords do not match",
                  })}
                  type="password"
                  className="w-full px-3 py-2 border border-gray-400 rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                  placeholder="Confirm new password"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600 font-sans">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                // Styling: High-contrast black fill
                className="bg-black text-white py-2 px-6 rounded-none hover:bg-gray-800 transition-colors duration-200 font-medium flex items-center space-x-2 font-sans border border-black"
              >
                <Save className="w-4 h-4" />
                <span>Update Password</span>
              </button>
            </form>
          </div>

          {/* Two-Factor Authentication Section */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-2">
              <div className="flex items-center space-x-3">
                <Smartphone className="w-5 h-5 text-gray-900" />
                <div>
                  <h2 className="text-lg font-bold text-gray-900 font-serif">
                    Two-Factor Authentication
                  </h2>
                  <p className="text-sm text-gray-700 font-sans">
                    Add an extra layer of security to your account
                  </p>
                </div>
              </div>
              {/* Toggle Switch */}
              <button
                onClick={toggleTwoFactor}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 border ${
                  twoFactorEnabled
                    ? "bg-black border-black"
                    : "bg-gray-100 border-gray-400"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    twoFactorEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Status Message (Visible when enabled) */}
            {twoFactorEnabled && (
              <div className="bg-white border border-green-600 rounded-none p-4">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800 font-sans">
                    Two-factor authentication is enabled
                  </span>
                </div>
                <p className="text-xs text-green-700 mt-1 font-sans">
                  Your account is protected with SMS verification
                </p>
              </div>
            )}
          </div>

          {/* API Access Section */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-2">
              <div className="flex items-center space-x-3">
                <Key className="w-5 h-5 text-gray-900" />
                <div>
                  <h2 className="text-lg font-bold text-gray-900 font-serif">
                    API Access
                  </h2>
                  <p className="text-sm text-gray-700 font-sans">
                    Generate API keys for third-party integrations
                  </p>
                </div>
              </div>
              {/* Toggle Switch */}
              <button
                onClick={toggleApiAccess}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 border ${
                  apiAccessEnabled
                    ? "bg-black border-black"
                    : "bg-gray-100 border-gray-400"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    apiAccessEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* API Key Display (Visible when enabled) */}
            {apiAccessEnabled && (
              <div className="space-y-4">
                <div className="bg-white border border-yellow-600 rounded-none p-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-800 font-sans">
                      API access enabled
                    </span>
                  </div>
                  <p className="text-xs text-yellow-700 mt-1 font-sans">
                    Keep your API keys secure and never share them publicly
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">
                    API Key
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value="ns_sk_1234567890abcdef..."
                      readOnly
                      className="flex-1 px-3 py-2 border border-gray-400 rounded-none bg-gray-50 text-gray-500 font-mono text-sm"
                    />
                    <button
                      type="button"
                      className="px-4 py-2 bg-white border border-gray-400 text-gray-700 rounded-none hover:bg-gray-100 transition-colors duration-200 font-medium font-sans"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Security;
