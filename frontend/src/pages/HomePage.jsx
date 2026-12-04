import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function HomePage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCourses(query = '') {
    setLoading(true);
    setError('');
    try {
      const qs = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : '';
      const data = await apiRequest(`/courses${qs}`);
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadCourses(search);
  }

  return (
    <div className="container main-content">
      <section className="hero">
        <h1>Plataforma de Vídeo-Aulas E-LEARN</h1>
        <p>
          Sistema modernizado com API REST em Node.js e interface desacoplada em React. Explore os
          cursos disponíveis, matricule-se e acompanhe seu progresso aula a aula.
        </p>

        <form onSubmit={handleSearch} className="search-bar">
          <input
            type="text"
            className="input"
            style={{ maxWidth: 380 }}
            placeholder="Buscar curso por título ou tópico..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Buscar
          </button>
          {search && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                loadCourses('');
              }}
            >
              Limpar
            </button>
          )}
        </form>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Carregando catálogo...</p>
      ) : courses.length === 0 ? (
        <div className="card">
          <p className="muted">Nenhum curso encontrado para esta busca.</p>
        </div>
      ) : (
        <div className="grid">
          {courses.map((course) => (
            <article key={course._id} className="card">
              <span className="badge">{course.topic}</span>
              <h2>{course.title}</h2>
              <p className="muted">{course.description}</p>
              <p className="muted">
                Instrutor: <strong>{course.instructor?.firstName} {course.instructor?.lastName}</strong>
              </p>
              <p className="muted">
                {course.lessonCount ?? course.lessons?.length ?? 0} aula(s) •{' '}
                {course.studentCount ?? course.students?.length ?? 0} aluno(s)
              </p>
              <Link to={`/courses/${course._id}`} className="btn btn-primary" style={{ marginTop: 'auto' }}>
                Ver Curso
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
