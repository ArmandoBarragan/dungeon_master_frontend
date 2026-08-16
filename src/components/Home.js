import React from 'react';
import { useNavigate } from 'react-router-dom';
import './styles/home.css';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      <h1 className="home-title">Dungeon Master</h1>
      <div className="home-actions">
        <div className="actions-container">
          <div className="button-column">
            <button className="btn btn-create-primary" onClick={() => navigate('/create')}>Create game</button>
          </div>
          <div className="button-column">
            <button className="btn btn-resume-secondary" onClick={() => navigate('/resume')}>Resume game</button>
          </div>
        </div>
      </div>
    </div>
  );
}
