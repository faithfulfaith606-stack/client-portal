import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { caseAPI } from '../../services/api';
import { LoadingSpinner } from '../common/Loading';
import toast from 'react-hot-toast';
import { 
  MagnifyingGlassIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const CaseLookup = () => {
  const [loading, setLoading] = useState(false);
  const [caseData, setCaseData] = useState(null);
  const [verificationType, setVerificationType] = useState('email');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    setCaseData(null);

    // 3-second loading simulation
    setTimeout(async () => {
      try {
        const verificationData = {};
        
        switch (verificationType) {
          case 'email':
            verificationData.email = data.email;
            break;
          case 'dob':
            verificationData.dateOfBirth = data.dateOfBirth;
            break;
          case 'phone':
            verificationData.phoneLastFour = data.phoneLastFour;
            break;
        }

        const response = await caseAPI.lookup(data.caseNumber, verificationData);
        setCaseData(response.data);
        toast.success('Case found successfully!');
        
      } catch (error) {
        const message = error.response?.data?.message || 'Case lookup failed';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    }, 3000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Closed':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Open':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Case Lookup</h1>
        <p className="mt-4 text-lg text-gray-600">
          Enter your case number and verification details to view your case information.
        </p>
      </div>

      {/* Lookup Form */}
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Case Number
            </label>
            <div className="mt-1 relative">
              <input
                {...register('caseNumber', {
                  required: 'Case number is required',
                  pattern: {
                    value: /^[A-Z0-9]+$/i,
                    message: 'Case number should contain only letters and numbers'
                  }
                })}
                type="text"
                placeholder="Enter your case number (e.g., CASE001)"
                className="block w-full px-3 py-2 pl-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            {errors.caseNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.caseNumber.message}</p>
            )}
          </div>

          {/* Verification Method Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Verification Method
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setVerificationType('email')}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  verificationType === 'email'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-sm font-medium">Email Address</div>
                <div className="text-xs text-gray-500 mt-1">Verify with your email</div>
              </button>
              
              <button
                type="button"
                onClick={() => setVerificationType('dob')}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  verificationType === 'dob'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-sm font-medium">Date of Birth</div>
                <div className="text-xs text-gray-500 mt-1">Verify with your DOB</div>
              </button>
              
              <button
                type="button"
                onClick={() => setVerificationType('phone')}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  verificationType === 'phone'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-sm font-medium">Phone (Last 4)</div>
                <div className="text-xs text-gray-500 mt-1">Last 4 digits of phone</div>
              </button>
            </div>
          </div>

          {/* Verification Input */}
          <div>
            {verificationType === 'email' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  placeholder="Enter your email address"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
            )}

            {verificationType === 'dob' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Date of Birth
                </label>
                <input
                  {...register('dateOfBirth', { required: 'Date of birth is required' })}
                  type="date"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.dateOfBirth && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                )}
              </div>
            )}

            {verificationType === 'phone' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Last 4 Digits of Phone Number
                </label>
                <input
                  {...register('phoneLastFour', {
                    required: 'Last 4 digits are required',
                    pattern: {
                      value: /^\d{4}$/,
                      message: 'Must be exactly 4 digits'
                    }
                  })}
                  type="text"
                  maxLength="4"
                  placeholder="1234"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.phoneLastFour && (
                  <p className="mt-1 text-sm text-red-600">{errors.phoneLastFour.message}</p>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center">
                <LoadingSpinner className="mr-2" />
                Looking up case...
              </div>
            ) : (
              'Look Up Case'
            )}
          </button>
        </form>
      </div>

      {/* Case Results */}
      {caseData && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Case Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Case Number</label>
                <p className="mt-1 text-sm text-gray-900 font-medium">{caseData.caseNumber}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500">Client Name</label>
                <p className="mt-1 text-sm text-gray-900">{caseData.clientName}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500">Case Type</label>
                <p className="mt-1 text-sm text-gray-900">{caseData.caseType}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500">Status</label>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseData.status)}`}>
                  {caseData.status}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Description</label>
                <p className="mt-1 text-sm text-gray-900">{caseData.description}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500">Balance</label>
                <p className="mt-1 text-sm text-gray-900 font-medium">
                  ${caseData.balance.toFixed(2)}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500">Created Date</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(caseData.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          {caseData.documents && caseData.documents.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-medium text-gray-900 mb-4">Available Documents</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {caseData.documents.map((doc, index) => (
                  <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                      <p className="text-xs text-gray-500">
                        Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button className="text-sm text-primary-600 hover:text-primary-500">
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Need to access more features? 
              <a href="/signup" className="ml-1 text-primary-600 hover:text-primary-500">
                Create an account
              </a> or 
              <a href="/login" className="ml-1 text-primary-600 hover:text-primary-500">
                sign in
              </a> for full access.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseLookup;