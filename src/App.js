import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CosmicBackground from './CosmicBackground';
import Auth from './components/Auth';
import Dashboard from './pages/Dashboard';
import EntryForm from './components/EntryForm';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

export default function JournalApp() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('auth'); // auth, dashboard, create, view, profile, admin
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [roles, setRoles] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);
  const [notification, setNotification] = useState('');
  const [loading, setLoading] = useState(false);

  // Change this to match your backend URL
  const API_BASE = 'http://localhost:8080';

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken) {
      setToken(storedToken);
      if (storedUser) {
        setUser(storedUser);
        fetchUserRoles(storedUser, storedToken);
      }
      setView('dashboard');
    }
  }, []);

  const fetchUserRoles = async (username, authToken) => {
    try {
      const response = await fetch(`${API_BASE}/user/${username}`, {
        headers: { 'Authorization': `Bearer ${authToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setRoles(data.roles || []);
      }
    } catch (err) {
      console.error('Error fetching roles:', err);
    }
  };

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleAuth = async (isLogin, { username, password, email }) => {
    setLoading(true);
    try {
      const endpoint = isLogin ? '/public/login' : '/public/signup';
      const url = `${API_BASE}${endpoint}`;
      const payload = { username, password, email };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.text();

      if (response.ok) {
        if (isLogin) {
          localStorage.setItem('token', data);
          localStorage.setItem('user', username);
          setToken(data);
          setUser(username);
          fetchUserRoles(username, data);
          setView('dashboard');
          showNotif('Welcome back! 🎉');
        } else {
          showNotif('Account created! Please login.');
        }
      } else {
        showNotif(`Error: ${data}`);
      }
    } catch (err) {
      showNotif('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setRoles([]);
    setView('auth');
    showNotif('See you later! 👋');
  };

  const handleEntrySubmit = async (entryData) => {
    setLoading(true);
    try {
      const url = editingEntry
        ? `${API_BASE}/journal/id/${editingEntry.id}`
        : `${API_BASE}/journal`;

      const method = editingEntry ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(entryData),
      });

      if (response.ok) {
        showNotif(editingEntry ? 'Entry updated! ✨' : 'Entry created! ✨');
        setView('dashboard');
        setEditingEntry(null);
      } else {
        showNotif('Failed to save entry');
      }
    } catch (err) {
      showNotif('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const pageVariants = {
    initial: { opacity: 0, scale: 0.8, filter: 'blur(10px)' },
    in: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    out: { opacity: 0, scale: 1.2, filter: 'blur(10px)' }
  };

  const pageTransition = {
    type: 'spring',
    stiffness: 50,
    damping: 20
  };

  // Handle logout from Dashboard
  useEffect(() => {
    if (view === 'logout') {
      handleLogout();
    }
  }, [view]);

  return (
    <div className="relative min-h-screen overflow-hidden text-white font-sans selection:bg-purple-500 selection:text-white">
      <CosmicBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            className="fixed top-4 left-1/2 z-50 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-200 text-sm font-medium backdrop-blur-md"
          >
            {notification}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {view === 'auth' && (
            <motion.div
              key="auth"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="flex-grow flex"
            >
              <Auth onLogin={handleAuth} loading={loading} />
            </motion.div>
          )}

          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="w-full"
            >
              <Dashboard
                user={user}
                token={token}
                setView={setView}
                roles={roles}
                onEdit={(entry) => {
                  setEditingEntry(entry);
                  setView('create'); // Reuse create view for editing
                }}
                API_BASE={API_BASE}
                showNotif={showNotif}
              />
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="admin"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="w-full"
            >
              <AdminDashboard
                token={token}
                setView={setView}
                API_BASE={API_BASE}
                showNotif={showNotif}
              />
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div
              key="profile"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="flex-grow flex"
            >
              <Profile
                user={user}
                token={token}
                setView={setView}
                API_BASE={API_BASE}
                showNotif={showNotif}
              />
            </motion.div>
          )}

          {(view === 'create' || view === 'view') && (
            <motion.div
              key="create"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="flex-grow flex"
            >
              <EntryForm
                onSubmit={handleEntrySubmit}
                initialData={editingEntry}
                onCancel={() => {
                  setView('dashboard');
                  setEditingEntry(null);
                }}
                loading={loading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}