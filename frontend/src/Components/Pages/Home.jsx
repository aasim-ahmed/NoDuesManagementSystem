import React from 'react';
import { HomeIcon, FileCheck, Clock, AlertCircle, User, BookOpen } from 'lucide-react';
import banner from "../Assets/banner.jpg";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero section with banner image and blur effect */}
      <div className="relative h-screen md:h-[600px] overflow-hidden">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center" 
          style={{ 
            backgroundImage: `url(${banner})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover'
          }}
        ></div>
        {/* Fallback if image fails to load */}
        <div 
          className="absolute inset-0 opacity-0"
         
        ></div>
        <div className="absolute inset-0 bg-indigo-900/40"></div>
        <div className="relative container mx-auto px-6 h-full flex flex-col justify-center items-start">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">
            No Dues Management System
          </h1>
          <p className="text-xl text-white max-w-2xl mb-8 drop-shadow-sm">
            Streamline your Dues clearance process with our easy-to-use No dues verification platform.
          </p>
          <button className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-md transition-colors duration-300 flex items-center shadow-lg">
            <HomeIcon className="mr-2 h-5 w-5" />
            Get Started
          </button>
        </div>
      </div>

      {/* Features section */}
      <div className="container mx-auto px-6 py-16 bg-gray-100">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Simplifying Dues Clearance
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="p-2 bg-indigo-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <FileCheck className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Easy Verification</h3>
            <p className="text-gray-600">
              Quick and simple verification process for students and faculty members.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="p-2 bg-indigo-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Real-time Updates</h3>
            <p className="text-gray-600">
              Get instant updates on clearance status from all departments.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="p-2 bg-indigo-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <AlertCircle className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Due Notifications</h3>
            <p className="text-gray-600">
              Automatic notifications for pending dues and clearance requirements.
            </p>
          </div>
        </div>
      </div>
      
      {/* User types section */}
      <div className="bg-gray-100 py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            Who Can Use Our System
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center mb-4">
                <User className="h-10 w-10 text-indigo-600 mr-3" />
                <h3 className="text-xl font-semibold text-gray-800">Students</h3>
              </div>
              <p className="text-gray-600">
                Track and complete your clearance process before graduation or semester end.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center mb-4">
                <BookOpen className="h-10 w-10 text-indigo-600 mr-3" />
                <h3 className="text-xl font-semibold text-gray-800">Faculty</h3>
              </div>
              <p className="text-gray-600">
                Manage dues and clearances for students in your department efficiently.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center mb-4 ">
                <User className="h-10 w-10 text-indigo-600 mr-3 " />
                <h3 className="text-xl font-semibold text-gray-800">HOD</h3>
              </div>
              <p className="text-gray-600">
                Get overview reports and manage clearance processes for your entire department.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="py-16 bg-gray-100 rounded-xl shadow-lg">
  <div class="container mx-auto px-6 text-center">
    <h2 class="text-4xl font-bold mb-6 text-gray-900">
      Ready to Get Started?
    </h2>
    <p class="text-xl text-gray-800 mb-10 max-w-2xl mx-auto">
      Log in to your account to manage your dues and clearance process effortlessly.
    </p>
    <div class="flex flex-col sm:flex-row justify-center gap-5">
      <button class="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-8 rounded-lg shadow-md transition-all duration-300 flex items-center justify-center">
        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838l-2.727 1.666 1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"></path>
        </svg>
        Student Login
      </button>
      <button class="bg-purple-500 hover:bg-purple-600 text-white font-medium py-3 px-8 rounded-lg shadow-md transition-all duration-300 flex items-center justify-center">
        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"></path>
        </svg>
        Faculty Login
      </button>
      <button class="bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-8 rounded-lg shadow-md transition-all duration-300 flex items-center justify-center">
        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clip-rule="evenodd"></path>
        </svg>
        HOD Login
      </button>
    </div>
  </div>
  <div class="max-w-4xl mx-auto mt-12 bg-white p-6 rounded-lg shadow-md">
    <p class="text-gray-700 text-center text-sm">
      Need assistance? Contact our support team at <span class="font-semibold text-gray-900">support@example.edu</span>
    </p>
  </div>
</div>

    </div>
  );
}