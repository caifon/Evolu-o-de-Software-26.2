import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span>E-</span>LEARN
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">
            Catálogo
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Painel ({user.role === 'instructor' ? 'Instrutor' : 'Aluno'})
              </Link>
              <Link to="/profile" className="nav-link">
                Perfil ({user.username})
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-secondary">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Entrar
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Criar Conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
