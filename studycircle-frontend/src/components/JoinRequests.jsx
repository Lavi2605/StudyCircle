// src/components/JoinRequests.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../state/AuthContext';
import { FaUser, FaCheck, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function JoinRequests() {
  const { id: groupId } = useParams();
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJoinRequests = async () => {
    try {
      const response = await axios.get(`/groups/${groupId}/join-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching join requests:', error);
      toast.error('Failed to load join requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      await axios.put(
        `/groups/${groupId}/join-requests/${requestId}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Request ${action === 'approve' ? 'approved' : 'rejected'}`);
      fetchJoinRequests(); // Refresh the list
    } catch (error) {
      console.error(`Error ${action}ing request:`, error);
      toast.error(`Failed to ${action} request`);
    }
  };

  useEffect(() => {
    fetchJoinRequests();
  }, [groupId]);

  if (isLoading) {
    return <div className="text-center py-4">Loading join requests...</div>;
  }

  const pendingRequests = requests.filter(req => req.status === 'pending');

  if (pendingRequests.length === 0) {
    return <div className="text-gray-500 text-center py-4">No pending join requests</div>;
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-4">Pending Join Requests</h2>
      <div className="space-y-4">
        {pendingRequests.map(request => (
          <div key={request._id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-100 p-3 rounded-full">
                  <FaUser className="text-gray-500" />
                </div>
                <div>
                  <p className="font-medium">{request.user?.name}</p>
                  <p className="text-sm text-gray-500">{request.user?.email}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleRequestAction(request._id, 'approve')}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-full"
                  title="Approve"
                >
                  <FaCheck />
                </button>
                <button
                  onClick={() => handleRequestAction(request._id, 'reject')}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                  title="Reject"
                >
                  <FaTimes />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}