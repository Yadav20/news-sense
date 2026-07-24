import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * Team member data. Photo paths reference files stored in the public directory.
 */
const teamMembers = [
  { 
    name: 'Rakshanda Patil', 
    role: 'Co-Founder & Developer', 
    photo: '/Rakshanda.jpeg' 
  },
  { 
    name: 'Suraj Yadav', 
    role: 'Co-Founder & Designer', 
    photo: '/Suraj.jpeg' 
  },
];

/**
 * OurTeam component displays information about the project team members,
 * including their roles and photos.
 */
const OurTeam = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Main content container, centered */}
      <main className="flex-1 max-w-5xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Our Team</h1>
        
        {/* Grid layout for team members */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {teamMembers.map((member) => (
            <div
              key={member.name}
              // Card styling: white background, shadow, centered content
              className="bg-white shadow rounded-lg p-6 flex flex-col items-center text-center"
            >
              {/* Photo/Avatar Container */}
              <div className="w-32 h-32 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                {member.photo ? (
                  // Display photo if path is provided
                  <img 
                    src={member.photo} 
                    alt={member.name} 
                    className="w-full h-full rounded-full object-cover" 
                  />
                ) : (
                  // Placeholder if photo path is missing
                  <span className="text-gray-400">Photo</span>
                )}
              </div>
              
              {/* Name and Role */}
              <h2 className="text-xl font-semibold">{member.name}</h2>
              <p className="text-gray-500">{member.role}</p>
            </div>
          ))}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default OurTeam;
