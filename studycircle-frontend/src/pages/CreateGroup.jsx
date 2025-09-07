import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreateGroupForm from '../components/CreateGroupForm';
import { useAuth } from '../state/AuthContext';
import { toast } from 'react-toastify';

const CreateGroup = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Please sign in to create a group
          </h2>
          <button
            onClick={() => navigate('/login')}
            className="mt-5 group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleSuccess = (group) => {
    toast.success(`Group "${group.name}" created successfully!`);
    navigate(`/group/${group._id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Create a New Study Group</h1>
          <p className="mt-2 text-sm text-gray-600">
            Fill in the details below to create a new study group. You'll be the admin of this group.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-medium text-blue-800 mb-2">Group Admin</h3>
            <div className="flex items-center">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 font-medium">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user.name || 'User'}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>
          </div>
          
          <CreateGroupForm onSuccess={handleSuccess} />
        </div>
        
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            Need help? Contact support at{' '}
            <a href="mailto:support@studycircle.com" className="text-indigo-600 hover:text-indigo-500">
              support@studycircle.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateGroup;
