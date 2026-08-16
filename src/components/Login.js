import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles/auth.css';
import { BASE_URL } from '../api';
import { setCookie } from '../cookies';

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Login failed');
      if (data.access_token) {
        setCookie('token', data.access_token, 7);
        setUser({ loggedIn: true });
        navigate('/');
      } else {
        throw new Error('Missing token in response');
      }
    } catch (err) {
      setError(err.message || 'Login error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <h2>Login</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <div className="auth-actions">
          <button className="btn primary" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
          <button type="button" className="btn" onClick={() => navigate('/')}>Back</button>
        </div>
      </form>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
