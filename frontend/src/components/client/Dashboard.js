// Client dashboard component
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { caseAPI } from '../../services/api';
import Loading from '../common/Loading';
import toast from 'react-hot-toast';
import { 
  DocumentTextIcon, 
  ClockIcon, 
  CurrencyDollarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await caseAPI.getMyCases();
      setCases(response.data);
    } catch (error) {
      toast.error('Failed to load cases');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Closed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'In Progress':
        return <ClockIcon className="h-5 w-5 text-blue-500" />;
      case 'Pending':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <DocumentTextIcon className="h-5 w-5 text-gray-500" />;
    }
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

  if (loading) {
    return <Loading message="Loading your dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Here's an overview of your cases and account information.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Cases</dt>
                  <dd className="text-lg font-medium text-gray-900">{cases.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active Cases</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {cases.filter(c => c.status !== 'Closed').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Balance</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    ${cases.reduce((sum, c) => sum + c.balance, 0).toFixed(2)}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="bg-white shadow overflow-hidden rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Your Cases</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            View and manage your active and closed cases.
          </p>
        </div>
        
        {cases.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No cases found</h3>
            <p className="mt-1 text-sm text-gray-500">
              You don't have any cases yet. Contact us to get started.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
           {cases.map((caseItem) => (
             <li key={caseItem._id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
               <div className="flex items-center justify-between">
                 <div className="flex items-center">
                   <div className="flex-shrink-0">
                     {getStatusIcon(caseItem.status)}
                   </div>
                   <div className="ml-4">
                     <div className="flex items-center">
                       <p className="text-sm font-medium text-primary-600">
                         {caseItem.caseNumber}
                       </p>
                       <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                         {caseItem.status}
                       </span>
                     </div>
                     <p className="text-sm text-gray-900">{caseItem.description}</p>
                     <p className="text-sm text-gray-500">
                       Type: {caseItem.caseType} • Created: {new Date(caseItem.createdAt).toLocaleDateString()}
                     </p>
                   </div>
                 </div>
                 <div className="flex items-center space-x-4">
                   {caseItem.balance > 0 && (
                     <span className="text-sm font-medium text-gray-900">
                       ${caseItem.balance.toFixed(2)}
                     </span>
                   )}
                   <button className="text-sm text-primary-600 hover:text-primary-500">
                     View Details
                   </button>
                 </div>
               </div>
             </li>
           ))}
         </ul>
       )}
     </div>

     {/* Notification Preferences */}
     <div className="mt-8 bg-white shadow rounded-lg p-6">
       <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Preferences</h3>
       <div className="space-y-4">
         <div className="flex items-center justify-between">
           <div>
             <label className="text-sm font-medium text-gray-700">Email Notifications</label>
             <p className="text-sm text-gray-500">Receive case updates via email</p>
           </div>
           <input 
             type="checkbox" 
             defaultChecked={user?.notificationPreferences?.email}
             className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
           />
         </div>
         <div className="flex items-center justify-between">
           <div>
             <label className="text-sm font-medium text-gray-700">SMS Notifications</label>
             <p className="text-sm text-gray-500">Receive urgent updates via text</p>
           </div>
           <input 
             type="checkbox" 
             defaultChecked={user?.notificationPreferences?.sms}
             className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
           />
         </div>
       </div>
     </div>
   </div>
 );
};

export default Dashboard;