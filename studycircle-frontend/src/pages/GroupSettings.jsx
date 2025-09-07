import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';
import axios from '../utils/axios';
import { toast } from 'react-toastify';
import JoinRequests from "../components/JoinRequests";

export default function GroupSettings() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [group, setGroup] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPrivate: false,
    maxMembers: 50,
    tags: ''
  });

  console.log('GroupSettings - Component mounted with id:', id);
  console.log('Current user:', user);

  useEffect(() => {
    console.log('useEffect - Fetching group data...');
    const fetchGroup = async () => {
      try {
        const response = await axios.get(`/groups/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('Group data received:', response.data);
        const groupData = response.data;
        setGroup(groupData);
        setFormData({
          name: groupData.name,
          description: groupData.description || '',
          isPrivate: groupData.isPrivate || false,
          maxMembers: groupData.maxMembers || 50,
          tags: groupData.tags?.join(', ') || ''
        });
      } catch (error) {
        console.error('Error fetching group:', error);
        toast.error('Failed to load group settings');
        navigate(`/group/${id}`);
      } finally {
        console.log('Finished loading');
        setIsLoading(false);
      }
    };

    if (id && token) {
      fetchGroup();
    } else {
      console.log('Missing id or token');
      setIsLoading(false);
    }
  }, [id, token, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSaving(true);
      const tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      await axios.put(
        `/groups/${id}`,
        { ...formData, tags },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Group settings updated successfully');
      navigate(`/group/${id}`);
    } catch (error) {
      console.error('Error updating group:', error);
      toast.error(error.response?.data?.message || 'Failed to update group settings');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Group Not Found</h1>
          <p className="mb-4">The group you're looking for doesn't exist or you don't have permission to view it.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Check if current user is the admin
  if (group.admin._id !== user?._id) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="mb-4">Only the group admin can access these settings.</p>
          <button
            onClick={() => navigate(`/group/${id}`)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Group
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate(`/group/${id}`)}
            className="mr-4 text-gray-600 hover:text-gray-800"
          >
            ← Back to Group
          </button>
          <h1 className="text-2xl font-bold">Group Settings</h1>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., study, programming, math"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPrivate"
                  name="isPrivate"
                  checked={formData.isPrivate}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isPrivate" className="ml-2 block text-sm text-gray-700">
                  Make this group private (requires approval to join)
                </label>
              </div>

              <div>
                <label htmlFor="maxMembers" className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Members
                </label>
                <select
                  id="maxMembers"
                  name="maxMembers"
                  value={formData.maxMembers}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="10">10 members</option>
                  <option value="20">20 members</option>
                  <option value="30">30 members</option>
                  <option value="50">50 members</option>
                  <option value="100">100 members</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/group/${id}`)}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
        <div className="mt-8">
        <JoinRequests />
      </div>
      </div>
    </div>
  );
}