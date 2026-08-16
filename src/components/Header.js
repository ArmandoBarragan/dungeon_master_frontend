import React from 'react';
import { useNavigate } from 'react-router-dom';
import { eraseCookie } from '../cookies';

export default function Header({ user, setUser }) {
  const navigate = useNavigate();

  function handleLogout() {
    eraseCookie('token');
    setUser(null);
    navigate('/');
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: 12 }}>
      {!user && (
        <>
          <button className="btn" onClick={() => navigate('/login')}>Sign in</button>
          <button className="btn" onClick={() => navigate('/register')}>Register</button>
        </>
      )}
      {user && (
        <button className="btn" onClick={handleLogout}>Log out</button>
      )}
    </div>
  );
}
