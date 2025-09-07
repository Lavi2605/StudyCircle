import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../state/AuthContext';
import { FaTrash, FaUsers, FaLock, FaLockOpen, FaCog, FaClock } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function GroupCard({ group, onDelete, isDiscover = false, onJoin }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = group?.admin?._id === user?._id;
  const isMember = group?.members?.some(m => m._id === user?._id);
  const hasPendingRequest = group?.joinRequests?.some(
    req => req.user?._id?.toString() === user?._id?.toString() && req.status === 'pending'
  );

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(true);
      await axios.delete(`/groups/${group._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Group deleted successfully');
      if (onDelete) {
        onDelete(group._id);
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error deleting group:', error);
      toast.error(error.response?.data?.message || 'Failed to delete group');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleJoinRequest = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (hasPendingRequest) {
      toast.info('Your join request is pending approval');
      return;
    }

    if (!user) {
      toast.error('Please log in to join groups');
      return;
    }

    try {
      setIsRequesting(true);
      const headers = { Authorization: `Bearer ${token}` };
      
      if (group.isPrivate) {
        await axios.post(
          `/groups/${group._id}/request-join`, 
          {}, 
          { headers }
        );
        toast.success('Join request sent to group admin');
      } else {
        await axios.post(
          '/groups/join/code', 
          { code: group.inviteCode }, 
          { headers }
        );
        toast.success('Successfully joined the group!');
      }
      
      if (onJoin) await onJoin();
    } catch (error) {
      console.error('Error in join request:', error);
      if (error.response?.status !== 400) {
        toast.error(error.response?.data?.message || 'Failed to process request');
      }
    } finally {
      setIsRequesting(false);
    }
  };

  const handleSettingsClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/group/${group._id}/settings`);
  };

  return (
    <div className="relative group">
      <Link 
        to={`/group/${group._id}`}
        className={`block bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 ${
          isDiscover ? 'cursor-default' : 'hover:border-blue-100'
        }`}
      >
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg text-gray-900 flex items-center">
                {group.name}
                {group.isPrivate ? (
                  <span className="ml-2 text-yellow-600 text-sm flex items-center">
                    <FaLock className="mr-1" /> Private
                  </span>
                ) : (
                  <span className="ml-2 text-green-600 text-sm flex items-center">
                    <FaLockOpen className="mr-1" /> Public
                  </span>
                )}
              </h3>
              {!isDiscover && isAdmin && (
                <button
                  onClick={handleSettingsClick}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                  title="Group settings"
                >
                  <FaCog className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <p className="text-sm text-gray-500 mt-1">{group.subject}</p>
            
            {group.description && (
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                {group.description}
              </p>
            )}
            
            <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center">
                <FaUsers className="mr-1" />
                <span>{group.members?.length || 0} members</span>
              </div>
              {group.tags?.length > 0 && (
                <div className="flex items-center">
                  <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                    {group.tags[0]}
                    {group.tags.length > 1 ? '...' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          {!isDiscover && isAdmin && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="ml-2 p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
              title="Delete group"
            >
              <FaTrash className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {isDiscover && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <button
              onClick={handleJoinRequest}
              disabled={isRequesting || hasPendingRequest || isMember}
              className={`w-full py-2 px-4 text-sm font-medium rounded-lg transition-colors ${
                hasPendingRequest
                  ? 'bg-yellow-100 text-yellow-700 cursor-not-allowed'
                  : isMember
                  ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
              }`}
            >
              {hasPendingRequest ? (
                <span className="flex items-center justify-center">
                  <FaClock className="mr-2" /> Request Pending
                </span>
              ) : isMember ? (
                'Joined'
              ) : group.isPrivate ? (
                isRequesting ? 'Sending Request...' : 'Request to Join'
              ) : (
                isRequesting ? 'Joining...' : 'Join Group'
              )}
            </button>
          </div>
        )}
      </Link>
    </div>
  );
}
