import GroupSettings from './pages/GroupSettings.jsx';
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Group from './pages/Group.jsx'
import CreateGroup from './pages/CreateGroup.jsx'
import Navbar from './components/Navbar.jsx'
import { useAuth } from './state/AuthContext.jsx'
import Account from './pages/Account.jsx'
import Password from './pages/Password.jsx'
import { ToastContainer } from 'react-toastify';

// Inside your App component's return statement, add:
<>
  {/* Your existing components */}
  <ToastContainer position="bottom-right" />
</>

const Protected = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/group/:id" element={<Protected><Group /></Protected>} />
          <Route path="/create-group" element={<Protected><CreateGroup /></Protected>} />
          <Route path="/account" element={<Protected><Account /></Protected>} />
          <Route path="/account/password" element={<Protected><Password /></Protected>} />
          <Route path="/group/:id/settings" element={<Protected><GroupSettings /></Protected>} />
        </Routes>
      </div>
    </div>
  )
}
