import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../state/AuthContext';
import GroupCard from '../components/GroupCard';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [discover, setDiscover] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    try {
      setIsLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [mine, d] = await Promise.all([
        axios.get('/groups', { headers }),
        axios.get('/groups/discover/list', { headers })
      ]);
      setGroups(mine.data);
      setDiscover(d.data);
    } catch (error) {
      console.error('Error loading groups:', error);
      toast.error('Failed to load groups');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    load();
  }, [token]);

  const joinByCode = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    
    try {
      await axios.post('/groups/join/code', { code: joinCode }, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setJoinCode('');
      await load();
      toast.success('Successfully joined the group!');
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error(error.response?.data?.message || 'Failed to join group');
    }
  };

  const handleGroupDelete = (deletedGroupId) => {
    setGroups(prev => prev.filter(g => g._id !== deletedGroupId));
    setDiscover(prev => prev.filter(g => g._id !== deletedGroupId));
  };

  const handleJoin = async () => {
    try {
      // Refresh both groups and discover lists
      const [mine, d] = await Promise.all([
        axios.get('/groups', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/groups/discover/list', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setGroups(mine.data);
      setDiscover(d.data);
    } catch (error) {
      console.error('Error refreshing groups:', error);
      toast.error('Failed to refresh groups');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white mb-8">
        <h1 className="text-3xl font-bold">Welcome back, {user?.name || 'User'}</h1>
        <p className="mt-2">Manage your study groups and discover new ones</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link 
          to="/create-group" 
          className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow flex items-center space-x-4"
        >
          <div className="bg-blue-100 p-3 rounded-full">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold">Create New Group</h3>
            <p className="text-sm text-gray-600">Start a new study circle</p>
          </div>
        </Link>
        
        <form onSubmit={joinByCode} className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-3">Join with Code</h3>
          <div className="flex space-x-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Enter group code"
              className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!joinCode.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Join
            </button>
          </div>
        </form>
      </div>

      {/* User's Groups */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-4">Your Study Circles</h2>
        {groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map(group => (
              <GroupCard 
                key={group._id}
                group={group}
                onDelete={handleGroupDelete}
                onJoin={handleJoin}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <p className="text-gray-600 mb-4">You haven't joined any groups yet.</p>
            <Link
              to="/create-group"
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Your First Group
            </Link>
          </div>
        )}
      </section>

      {/* Discover Groups */}
      {discover.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Discover Groups</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discover.map(group => (
              <GroupCard 
                key={group._id}
                group={group}
                isDiscover
                onJoin={handleJoin}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
