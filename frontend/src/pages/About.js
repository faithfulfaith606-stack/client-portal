// About page
import React from 'react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">About ClientPortal</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          We provide professional legal and administrative services with cutting-edge technology
          to ensure our clients receive the best possible support and outcomes.
        </p>
      </div>

      <div className="prose prose-lg max-w-none">
        <div className="bg-white shadow rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
          <p className="text-gray-600 mb-6">
            At ClientPortal, we believe that everyone deserves access to high-quality legal and 
            administrative services. Our mission is to bridge the gap between complex legal processes 
            and the people who need them most, using technology to make legal services more accessible, 
            transparent, and efficient.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">What We Do</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Legal Services</h3>
              <p className="text-gray-600">
                Comprehensive legal consultation, document preparation, contract review, 
                and representation across various legal matters.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Administrative Support</h3>
              <p className="text-gray-600">
                Professional administrative services including case management, 
                filing assistance, and regulatory compliance support.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Client Portal Technology</h3>
              <p className="text-gray-600">
                Secure, user-friendly digital platform for case tracking, document access, 
                and communication with our team.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Access</h3>
              <p className="text-gray-600">
                Round-the-clock access to your case information, documents, and 
                communication tools through our secure portal.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
          <ul className="space-y-4">
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
              </div>
              <p className="ml-4 text-gray-600">
                <strong>Experienced Team:</strong> Our professionals have years of experience 
                in legal and administrative services across various industries.
              </p>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
              </div>
              <p className="ml-4 text-gray-600">
                <strong>Technology-Driven:</strong> We leverage modern technology to streamline 
                processes and provide better service to our clients.
              </p>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
              </div>
              <p className="ml-4 text-gray-600">
                <strong>Client-Focused:</strong> Every decision we make is centered around 
                providing the best possible outcomes for our clients.
              </p>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
              </div>
              <p className="ml-4 text-gray-600">
                <strong>Transparent Process:</strong> We believe in keeping our clients informed 
                at every step of their case through clear communication and regular updates.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;