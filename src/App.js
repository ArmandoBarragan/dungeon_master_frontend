import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import Home from './components/Home';
import CreateWorldForm from './components/CreateWorldForm';
import ResumeWorldList from './components/ResumeWorldList';
import Game from './components/Game';
import Login from './components/Login';
import Register from './components/Register';
import { getCookie } from './cookies';

function AppContent({ user, setUser }) {
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith('/game/');

  return (
    <div className="App root">
      {!isGameRoute && <Header user={user} setUser={setUser} />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register setUser={setUser} />} />
        <Route path="/create" element={user ? <CreateWorldForm /> : <Navigate to="/login" />} />
        <Route path="/resume" element={user ? <ResumeWorldList /> : <Navigate to="/login" />} />
        <Route path="/game/:gameId/:questId" element={user ? <Game /> : <Navigate to="/login" />} />
      </Routes>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getCookie('token');
    if (token) setUser({ loggedIn: true });
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="App root"><div style={{ padding: '24px' }}>Loading...</div></div>;
  }

  return (
    <Router>
      <AppContent user={user} setUser={setUser} />
    </Router>
  );
}

export default App;
