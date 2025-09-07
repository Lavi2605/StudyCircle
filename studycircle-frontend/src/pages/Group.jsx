import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../state/AuthContext';
import Tabs from '../components/Tabs';
import KanbanBoard from '../components/KanbanBoard';
import ResourceList from '../components/ResourceList';
import ChatWindow from '../components/ChatWindow';
import { FaUserShield, FaUsers, FaTag, FaInfoCircle, FaTrash, FaCog } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function Group() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [group, setGroup] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [active, setActive] = useState('Tasks');
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`
  }), [token]);

  const isAdmin = group?.admin?._id === user?._id;

  const load = async () => {
    try {
      const [g, t, r] = await Promise.all([
        axios.get(`/groups/${id}`, { headers }),
        axios.get(`/tasks/group/${id}`, { headers }),
        axios.get(`/resources/group/${id}`, { headers })
      ]);
      setGroup(g.data);
      setTasks(t.data);
      setResources(r.data);
    } catch (error) {
      console.error('Error loading group data:', error);
      toast.error('Failed to load group data');
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleDeleteGroup = async () => {
    if (!window.confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(true);
      await axios.delete(`/groups/${id}`, { headers });
      toast.success('Group deleted successfully');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting group:', error);
      toast.error(error.response?.data?.message || 'Failed to delete group');
    } finally {
      setIsDeleting(false);
    }
  };

  const refreshResources = async () => {
    const r = await axios.get(`/resources/group/${id}`, { headers })
    setResources(r.data)
  }

  const addTask = async () => {
    if (!newTask.title) return
    const res = await axios.post(`/tasks/group/${id}`, newTask, { headers })
    setTasks(prev => [...prev, res.data])
    setNewTask({ title: '', description: '' })
  }

  const reorder = async (columns) => {
    const res = await axios.put(`/tasks/group/${id}/reorder`, { columns }, { headers })
    setTasks(res.data)
  }

  const updateTask = async (taskId, props) => {
    const res = await axios.put(`/tasks/${taskId}`, props, { headers })
    setTasks(prev => prev.map(t => t._id===taskId ? res.data : t))
  }

  if (!group) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 opacity-90" />
        <div className="relative px-6 py-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-extrabold mb-1">{group.name}</h1>
              <p className="text-lg text-white/90 mb-2">{group.subject}</p>
              
              <div className="flex items-center space-x-4 text-sm mt-4">
                <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                  <FaUserShield className="mr-1" />
                  <span>Admin: {group.admin?.name || 'Loading...'}</span>
                </div>
                <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                  <FaUsers className="mr-1" />
                  <span>{group.members?.length || 0} Members</span>
                </div>
                {group.tags?.length > 0 && (
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <FaTag className="mr-1" />
                    <span>{group.tags.slice(0, 2).join(', ')}{group.tags.length > 2 ? '...' : ''}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center space-x-1 bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg transition-colors"
              >
                <FaInfoCircle />
                <span>{showDetails ? 'Hide' : 'Show'} Details</span>
              </button>
              
              {isAdmin && (
                <button 
                  onClick={handleDeleteGroup}
                  disabled={isDeleting}
                  className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <FaTrash />
                  <span>{isDeleting ? 'Deleting...' : 'Delete Group'}</span>
                </button>
              )}
            </div>
          </div>
          
          {showDetails && (
            <div className="mt-4 p-4 bg-white/10 rounded-lg backdrop-blur-sm">
              <h3 className="font-semibold mb-2">Group Details</h3>
              {group.description && <p className="mb-2">{group.description}</p>}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Invite Code: <span className="font-mono bg-black/20 px-2 py-1 rounded">{group.inviteCode}</span></div>
                <div>Created: {new Date(group.createdAt).toLocaleDateString()}</div>
                <div>Privacy: {group.isPrivate ? 'Private' : 'Public'}</div>
                <div>Max Members: {group.maxMembers || 'Unlimited'}</div>
              </div>
              {isAdmin && (
                <div className="mt-3 pt-3 border-t border-white/20 flex justify-end">
                  <button 
                    className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded flex items-center space-x-1"
                    onClick={() => navigate(`/group/${group._id}/settings`)}
                  >
                    <FaCog className="mr-1" />
                    <span>Group Settings</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Tabs tabs={['Tasks','Resources','Chat']} active={active} onChange={setActive} />

      {active === 'Tasks' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl shadow flex gap-2">
            <input 
              value={newTask.title} 
              onChange={e => setNewTask(s => ({...s, title: e.target.value}))} 
              placeholder="Task title"
              className="border rounded px-3 py-2 flex-1"
            />
            <input 
              value={newTask.description} 
              onChange={e => setNewTask(s => ({...s, description: e.target.value}))} 
              placeholder="Description"
              className="border rounded px-3 py-2 flex-1"
            />
            <button 
              onClick={addTask} 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Add
            </button>
          </div>
          <KanbanBoard tasks={tasks} onReorder={reorder} onUpdateTask={updateTask} />
        </div>
      )}

      {active === 'Resources' && (
        <div className="animate-[fadeIn_0.4s_ease]">
          <ResourceList groupId={id} resources={resources} refresh={refreshResources} />
        </div>
      )}

      {active === 'Chat' && (
        <div className="animate-[fadeIn_0.4s_ease]">
          <ChatWindow groupId={id} />
        </div>
      )}
    </div>
  );
}
