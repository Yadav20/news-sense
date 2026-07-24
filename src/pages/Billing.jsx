import React, { useState } from 'react';
import { CreditCard, Download, ArrowLeft, Check, Star, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

/**
 * Billing component displays subscription pricing plans and historical billing information.
 * This is a static component representing the UI for a potential billing system.
 */
const Billing = () => {
  const navigate = useNavigate();
  // State to track the currently selected plan in the UI (for simulated upgrade)
  const [selectedPlan, setSelectedPlan] = useState('free'); 

  // --- Static Pricing Plan Data ---
  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '0/-',
      period: 'forever',
      features: [
        '10 article summaries per day',
        '5 fake news checks per day',
        'Basic news categories',
        'Email notifications'
      ],
      current: true // Marks the current active plan
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '900/-',
      period: 'per month',
      features: [
        'Unlimited article summaries',
        'Unlimited fake news detection',
        'Advanced AI analysis',
        'Priority support',
        'Custom news categories',
        'API access',
        'Export summaries'
      ],
      popular: true // Marks the most popular plan
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: '2499/-',
      period: 'per month',
      features: [
        'Everything in Pro',
        'Team collaboration',
        'Advanced analytics',
        'Custom integrations',
        'Dedicated support',
        'White-label options'
      ]
    }
  ];

  // --- Static Billing History Data ---
  const billingHistory = [
    {
      id: 1,
      date: 'Aug 1, 2025',
      description: 'Pro Plan - Monthly',
      amount: '900/-',
      status: 'Paid',
      invoice: 'INV-001'
    },
    {
      id: 2,
      date: 'Oct 1, 2025',
      description: 'Pro Plan - Monthly',
      amount: '900/-',
      status: 'Paid',
      invoice: 'INV-002'
    }
  ];

  /**
   * Simulates the plan upgrade process. Updates local state and shows a toast notification.
   * @param {string} planId - The ID of the plan to upgrade to.
   */
  const handleUpgrade = (planId) => {
    setSelectedPlan(planId); // Update local state
    if (planId !== 'free') {
      toast.success(`Upgrading to ${plans.find(p => p.id === planId).name} plan...`);
    }
  };

  /**
   * Simulates the invoice download process.
   * @param {string} invoiceId - The ID of the invoice to download.
   */
  const downloadInvoice = (invoiceId) => {
    toast.success(`Downloading invoice ${invoiceId}...`);
  };

  // Find the currently active plan object for display
  const currentPlan = plans.find(p => p.current);

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header and Navigation */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/account')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4 font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Account</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900 border-b-2 border-black pb-1">Billing & Subscription</h1>
          <p className="text-gray-700 mt-2 font-sans">Manage your subscription and billing information</p>
        </div>

        {/* Current Plan Summary */}
        <div className="bg-white border border-black p-6 mb-8">
          <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900 font-serif">Current Plan</h2>
              <p className="text-sm text-gray-700 font-sans">You are currently on the {currentPlan.name} plan</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 font-serif">{currentPlan.price}</div>
              <div className="text-sm text-gray-500 font-sans">per month</div>
            </div>
          </div>
          
          {/* Next Charge Information Box */}
          <div className="border border-blue-600 bg-white p-4">
            <p className="text-sm text-gray-900 font-sans">
              <strong>Next charge:</strong> No upcoming charges. Upgrade to Pro for unlimited access to all features.
            </p>
          </div>
        </div>

        {/* Pricing Plans Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Choose Your Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                // Plan Card: Uses border to highlight current/popular plans
                className={`relative bg-white border-2 transition-all duration-200 ${
                  plan.current || plan.popular ? 'border-black' : 'border-gray-300 hover:border-gray-500'
                }`}
              >
                {/* 'Most Popular' Tag */}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-black text-white px-3 py-1 rounded-none text-xs font-medium font-sans flex items-center space-x-1">
                      <Star className="w-3 h-3 text-white fill-current" />
                      <span>Most Popular</span>
                    </span>
                  </div>
                )}
                
                <div className="p-6">
                  {/* Plan Name and Price */}
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900 font-serif">{plan.name}</h3>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-gray-900 font-serif">{plan.price}</span>
                      <span className="text-gray-500 ml-1 font-sans">/{plan.period}</span>
                    </div>
                  </div>

                  {/* Feature List */}
                  <ul className="space-y-3 mb-6 border-t border-b border-gray-200 py-4">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span className="text-sm text-gray-700 font-sans">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Action Button */}
                  <button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={plan.current}
                    // Button styling: Black fill for upgrade, gray for current
                    className={`w-full py-2 px-4 rounded-none font-medium transition-colors duration-200 font-sans ${
                      plan.current
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-400'
                        : 'bg-black text-white hover:bg-gray-800'
                    }`}
                  >
                    {plan.current ? 'Current Plan' : `Upgrade to ${plan.name}`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Billing History Section */}
        <div className="bg-white border border-black">
          <div className="border-b border-gray-400 px-6 py-4">
            <h2 className="text-lg font-bold text-gray-900 font-serif">Billing History</h2>
          </div>
          
          <div className="p-6">
            {billingHistory.length > 0 ? (
              <div className="space-y-4">
                {billingHistory.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between py-4 border-b border-gray-200 last:border-b-0">
                    <div className="flex items-center space-x-4">
                      {/* Transaction Icon */}
                      <div className="w-10 h-10 bg-white border border-gray-400 rounded-full flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-gray-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 font-sans">{transaction.description}</h3>
                        <p className="text-sm text-gray-500 font-sans">{transaction.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right font-sans">
                        <div className="text-sm font-bold text-gray-900">{transaction.amount}</div>
                        <div className="text-xs text-green-600">{transaction.status}</div>
                      </div>
                      {/* Download Invoice Button */}
                      <button
                        onClick={() => downloadInvoice(transaction.invoice)}
                        className="text-gray-700 hover:text-black transition-colors duration-200 p-2 border border-gray-400 rounded-none hover:bg-gray-100"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // Empty state for billing history
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900 font-serif mb-2">No billing history</h3>
                <p className="text-gray-700 font-sans">You're currently on the free plan with no charges</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Billing;