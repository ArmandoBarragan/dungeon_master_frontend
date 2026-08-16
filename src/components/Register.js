import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles/auth.css';
import { BASE_URL } from '../api';
import { setCookie } from '../cookies';

export default function Register({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (res.status === 201 && data.access_token) {
        setCookie('token', data.access_token, 7);
        setUser({ loggedIn: true });
        navigate('/');
      } else if (!res.ok) {
        throw new Error(data.detail || 'Registration failed');
      } else {
        throw new Error('Missing token in response');
      }
    } catch (err) {
      setError(err.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <h2>Register</h2>
      <form onSubmit={submit}>
        <label>Name</label>
        <input value={name} onChange={e => setName(e.target.value)} />
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <div className="auth-actions">
          <button className="btn primary" type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</button>
          <button type="button" className="btn" onClick={() => navigate('/')}>Back</button>
        </div>
      </form>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
