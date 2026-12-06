import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    role: 'student'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container main-content">
      <div className="card form-card">
        <h1>Criar Conta</h1>
        <p className="muted">Escolha seu perfil e comece a estudar ou publicar vídeo-aulas.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="firstName">Nome</label>
            <input
              id="firstName"
              className="input"
              value={form.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="lastName">Sobrenome</label>
            <input
              id="lastName"
              className="input"
              value={form.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="username">Usuário</label>
            <input
              id="username"
              className="input"
              value={form.username}
              onChange={(e) => updateField('username', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Senha (mín. 6 caracteres)</label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="role">Perfil</label>
            <select
              id="role"
              className="select"
              value={form.role}
              onChange={(e) => updateField('role', e.target.value)}
            >
              <option value="student">Aluno</option>
              <option value="instructor">Instrutor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Criando...' : 'Criar Conta'}
          </button>
        </form>

        <p className="muted">
          Já possui conta? <Link to="/login" style={{ color: '#a5b4fc' }}>Entrar</Link>
        </p>
      </div>
    </div>
  );
}
