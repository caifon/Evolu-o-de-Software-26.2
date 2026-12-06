import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', topic: '', description: '' });
  const [creating, setCreating] = useState(false);

  async function loadDashboard() {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const endpoint =
        user.role === 'instructor' ? '/courses/instructor/mine' : '/courses/student/mine';
      const data = await apiRequest(endpoint);
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [user]);

  async function handleCreateCourse(e) {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setForm({ title: '', topic: '', description: '' });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteCourse(courseId) {
    setError('');
    try {
      await apiRequest(`/courses/${courseId}`, { method: 'DELETE' });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <div className="container main-content">
        <div className="card">
          <p>Faça login para acessar o painel.</p>
          <Link to="/login" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            Ir para Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container main-content">
      <section className="hero">
        <h1>
          Painel do {user.role === 'instructor' ? 'Instrutor' : 'Aluno'} — Olá, {user.firstName}!
        </h1>
        <p>
          {user.role === 'instructor'
            ? 'Gerencie seus cursos e publique novas vídeo-aulas.'
            : 'Acompanhe seus cursos matriculados e seu progresso.'}
        </p>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {user.role === 'instructor' && (
        <section className="card" style={{ marginBottom: '2rem' }}>
          <h2>Criar Novo Curso</h2>
          <form onSubmit={handleCreateCourse}>
            <div className="field">
              <label htmlFor="courseTitle">Título</label>
              <input
                id="courseTitle"
                className="input"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="courseTopic">Tópico / Categoria</label>
              <input
                id="courseTopic"
                className="input"
                value={form.topic}
                onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="courseDesc">Descrição</label>
              <textarea
                id="courseDesc"
                rows="3"
                className="textarea"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Criando...' : 'Criar Curso'}
            </button>
          </form>
        </section>
      )}

      <h2 style={{ marginBottom: '1rem' }}>
        {user.role === 'instructor' ? 'Meus Cursos Publicados' : 'Cursos Matriculados'}
      </h2>

      {loading ? (
        <p className="muted">Carregando...</p>
      ) : courses.length === 0 ? (
        <div className="card">
          <p className="muted">
            {user.role === 'instructor'
              ? 'Você ainda não publicou nenhum curso.'
              : 'Você ainda não se matriculou em nenhum curso.'}
          </p>
          {user.role === 'student' && (
            <Link to="/" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              Explorar Catálogo
            </Link>
          )}
        </div>
      ) : (
        <div className="grid">
          {courses.map((course) => (
            <article key={course._id} className="card">
              <span className="badge">{course.topic}</span>
              <h3>{course.title}</h3>
              <p className="muted">{course.description}</p>
              <p className="muted">{course.lessonCount ?? course.lessons?.length ?? 0} aula(s)</p>

              {course.progress && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span className="muted">Progresso</span>
                    <strong>{course.progress.percentage}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${course.progress.percentage}%` }} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                <Link to={`/courses/${course._id}`} className="btn btn-primary">
                  {user.role === 'instructor' ? 'Gerenciar Aulas' : 'Continuar'}
                </Link>
                {user.role === 'instructor' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course._id)}
                    className="btn btn-danger"
                  >
                    Excluir
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
