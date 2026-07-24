import React from 'react';

/**
 * LoadingSkeleton component displays animated placeholder elements
 * while data is being fetched. It mimics the structure of the NewsCard component
 * to provide a smooth user experience.
 *
 * @param {number} [count=6] - The number of skeleton items to display.
 */
const LoadingSkeleton = ({ count = 6 }) => {
  return (
    // Outer container with spacing between skeleton items
    <div className="space-y-6">
      {/* Generate an array and map over it to create 'count' number of skeletons */}
      {Array.from({ length: count }).map((_, index) => (
        // Individual skeleton item container
        <div 
          key={index} 
          className="bg-white rounded-lg shadow-sm p-6 animate-pulse" // 'animate-pulse' provides the wave effect
        >
          <div className="flex space-x-4">
            
            {/* Placeholder for the image */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
            </div>
            
            {/* Placeholder for the text content */}
            <div className="flex-1 space-y-3">
              
              {/* Placeholder for the Title (longer line) */}
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              
              {/* Placeholder for Author/Source line */}
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              
              {/* Placeholder for Description lines */}
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
              </div>
              
              {/* Placeholder for Action Buttons (Read, Summarize, Save) */}
              <div className="flex space-x-2">
                <div className="h-8 bg-gray-200 rounded w-16"></div>
                <div className="h-8 bg-gray-200 rounded w-20"></div>
                <div className="h-8 bg-gray-200 rounded w-12"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;