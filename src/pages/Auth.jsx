import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { User, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';


/**
 * Auth component handles user login and registration using email/password authentication.
 * It uses react-hook-form for efficient form management and validation.
 */
const Auth = () => {
  const navigate = useNavigate();
  // Initialize react-hook-form for validation and state management
  const { register, handleSubmit, formState: { errors } } = useForm();
  // State to toggle between Login (true) and Register (false) views
  const [isLogin, setIsLogin] = useState(true);
  // Access global sign-in function from AuthContext to update local state upon successful login
  const { signIn } = useAuth(); 

  /**
   * Registers a new user with Supabase using email and password.
   * Email confirmation logic has been removed.
   */
  const registerUser = async (formData) => {
    try {
      const email = String(formData.username).trim(); // Assuming 'username' field collects the email
      const password = String(formData.password);

      // Use Supabase's direct email/password sign-up
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Registration successful! Please sign in.');
        setIsLogin(true); // Switch to login view after successful registration
      }
    } catch (err) {
      console.error('Registration error:', err);
      toast.error('Something went wrong. Try again.');
    }
  };

  /**
   * Logs a user in using email and password.
   */
  const loginUser = async (formData) => {
    try {
      const email = String(formData.username).trim(); // Assuming 'username' field collects the email
      const password = String(formData.password);

      // Use Supabase's direct email/password sign-in
      const { data: loginData, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;
      
      // Update global AuthContext state with the new user session data
      signIn(loginData.user); 
      
      toast.success('Login successful!');
      navigate('/account'); // Redirect to account page
    } catch (err) {
      console.error('Login error:', err);
      // Display error message from Supabase or a generic failure message
      toast.error(err.message || 'Login failed');
    }
  };

  /**
   * The main submission handler determined by react-hook-form.
   * Directs flow to either login or registration function.
   */
  const onSubmit = (formData) => {
    if (isLogin) {
      loginUser(formData);
    } else {
      registerUser(formData);
    }
  };

  return (
    // Base style: White background, centered layout
    <div className="min-h-screen flex items-center justify-center bg-white text-gray-900 font-serif py-12 px-4 sm:px-6 lg:px-8">
      {/* Form container: Max-width, sharp black border for high contrast */}
      <div className="max-w-md w-full space-y-8 p-10 bg-white border border-black">
        <div>
          {/* Heading */}
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 font-serif">
            {isLogin ? 'Sign In' : 'Create Account'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-700 font-sans">
            Stay informed with personalized news.
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Input Group Container: Uses border-black for a solid look */}
          <div className="rounded-md shadow-sm -space-y-px border border-black">
            
            {/* Email/Username Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-600" />
              </div>
              <input
                id="username"
                name="username"
                type="email" 
                autoComplete="username"
                required
                // Input styling: Removed rounded corners, black focus ring
                className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-none focus:outline-none focus:ring-black focus:border-black focus:z-10 sm:text-sm"
                placeholder="Email address"
                {...register("username", { required: "Email is required" })}
              />
            </div>
            {errors.username && <p className="mt-2 text-sm text-red-600 font-sans">{errors.username.message}</p>}

            {/* Password Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-600" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                // Input styling: Removed rounded corners, black focus ring
                className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-none focus:outline-none focus:ring-black focus:border-black focus:z-10 sm:text-sm"
                placeholder="Password"
                {...register("password", { required: "Password is required" })}
              />
            </div>
            {errors.password && <p className="mt-2 text-sm text-red-600 font-sans">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            {isLogin && (
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  // Checkbox styling: High contrast black
                  className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded-none"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 font-sans">
                  Remember me
                </label>
              </div>
            )}
            <div className="text-sm">
              <a href="#" className="font-medium text-gray-800 hover:text-black hover:underline font-sans">
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            {/* Submit Button */}
            <button
              type="submit"
              // Button styling: Full width, black background, sharp corners
              className="group relative w-full flex justify-center py-2 px-4 border border-black text-sm font-bold rounded-none text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black font-sans"
            >
              {isLogin ? 'SIGN IN' : 'SIGN UP'}
            </button>
          </div>
        </form>
        
        {/* Toggle between Login and Registration */}
        <div className="text-sm text-center font-sans">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-medium text-gray-800 hover:text-black hover:underline"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;

