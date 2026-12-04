import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailsPage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [lessonForm, setLessonForm] = useState({
    number: 1,
    title: '',
    description: '',
    videoType: 'url',
    videoUrl: ''
  });
  const [videoFile, setVideoFile] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  async function loadCourse() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/courses/${courseId}`);
      setCourse(data.course);
      setLessonForm((prev) => ({
        ...prev,
        number: (data.course.lessons?.length || 0) + 1
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourse();
  }, [courseId]);

  async function handleEnroll() {
    setError('');
    setFeedback('');
    try {
      await apiRequest(`/courses/${courseId}/enroll`, { method: 'POST' });
      setFeedback('Matrícula realizada com sucesso!');
      await loadCourse();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateLesson(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSavingLesson(true);
    try {
      const formData = new FormData();
      formData.append('number', String(lessonForm.number));
      formData.append('title', lessonForm.title);
      formData.append('description', lessonForm.description);
      formData.append('videoType', lessonForm.videoType);

      if (lessonForm.videoType === 'url') {
        formData.append('videoUrl', lessonForm.videoUrl);
      } else if (lessonForm.videoType === 'upload' && videoFile) {
        formData.append('video', videoFile);
      }

      await apiRequest(`/courses/${courseId}/lessons`, {
        method: 'POST',
        body: formData
      });

      setLessonForm({
        number: (course?.lessons?.length || 0) + 2,
        title: '',
        description: '',
        videoType: 'url',
        videoUrl: ''
      });
      setVideoFile(null);
      setFeedback('Vídeo-aula adicionada ao curso!');
      await loadCourse();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingLesson(false);
    }
  }

  if (loading) {
    return <div className="container main-content"><p className="muted">Carregando curso...</p></div>;
  }

  if (!course) {
    return (
      <div className="container main-content">
        <div className="alert alert-error">{error || 'Curso não encontrado.'}</div>
      </div>
    );
  }

  const canWatch = course.isOwner || course.isEnrolled;

  return (
    <div className="container main-content">
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <section className="hero">
        <span className="badge">{course.topic}</span>
        <h1 style={{ marginTop: '0.5rem' }}>{course.title}</h1>
        <p>{course.description}</p>
        <p className="muted" style={{ marginTop: '0.75rem' }}>
          Instrutor: <strong>{course.instructor?.firstName} {course.instructor?.lastName}</strong> ({course.instructor?.username})
        </p>

        {course.progress && (
          <div style={{ marginTop: '1rem', maxWidth: 420 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="muted">Seu progresso</span>
              <strong>{course.progress.percentage}% ({course.progress.completedCount}/{course.progress.totalLessons})</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${course.progress.percentage}%` }} />
            </div>
          </div>
        )}

        <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {!user && (
            <Link to="/login" className="btn btn-primary">
              Entre para se matricular
            </Link>
          )}
          {user?.role === 'student' && !course.isEnrolled && (
            <button type="button" onClick={handleEnroll} className="btn btn-primary">
              Matricular-se neste Curso
            </button>
          )}
          {course.isEnrolled && (
            <span className="badge badge-success">Matriculado</span>
          )}
        </div>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Grade de Vídeo-Aulas ({course.lessons.length})</h2>
        {course.lessons.length === 0 ? (
          <div className="card">
            <p className="muted">Nenhuma aula publicada neste curso ainda.</p>
          </div>
        ) : (
          <div className="lesson-list">
            {course.lessons.map((lesson) => {
              const completed = course.progress?.completedLessonIds?.includes(lesson._id);
              return (
                <div key={lesson._id} className="lesson-item">
                  <div>
                    <strong>Aula {lesson.number}: {lesson.title}</strong>
                    <div className="muted">
                      Tipo: {lesson.videoType === 'upload' ? 'Vídeo Hospedado' : lesson.videoType === 'url' ? 'Vídeo Externo' : 'Texto'}
                      {completed ? ' • Concluída' : ''}
                    </div>
                  </div>
                  {canWatch ? (
                    <Link to={`/courses/${course._id}/lessons/${lesson._id}`} className="btn btn-primary">
                      Assistir Aula
                    </Link>
                  ) : (
                    <span className="muted">Matricule-se para assistir</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {course.isOwner && (
        <section className="card">
          <h2>Adicionar Nova Vídeo-Aula</h2>
          <form onSubmit={handleCreateLesson}>
            <div className="field">
              <label htmlFor="lessonNumber">Número da Aula</label>
              <input
                id="lessonNumber"
                type="number"
                min="1"
                className="input"
                value={lessonForm.number}
                onChange={(e) => setLessonForm((p) => ({ ...p, number: e.target.value }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="lessonTitle">Título da Aula</label>
              <input
                id="lessonTitle"
                className="input"
                value={lessonForm.title}
                onChange={(e) => setLessonForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="lessonDesc">Descrição / Material de Apoio</label>
              <textarea
                id="lessonDesc"
                rows="3"
                className="textarea"
                value={lessonForm.description}
                onChange={(e) => setLessonForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="field">
              <label htmlFor="videoType">Origem do Conteúdo</label>
              <select
                id="videoType"
                className="select"
                value={lessonForm.videoType}
                onChange={(e) => setLessonForm((p) => ({ ...p, videoType: e.target.value }))}
              >
                <option value="url">Link de Vídeo (YouTube ou MP4 externo)</option>
                <option value="upload">Upload de Arquivo de Vídeo (MP4/WebM)</option>
                <option value="text">Somente Texto</option>
              </select>
            </div>

            {lessonForm.videoType === 'url' && (
              <div className="field">
                <label htmlFor="videoUrl">URL do Vídeo</label>
                <input
                  id="videoUrl"
                  type="url"
                  className="input"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm((p) => ({ ...p, videoUrl: e.target.value }))}
                  required
                />
              </div>
            )}

            {lessonForm.videoType === 'upload' && (
              <div className="field">
                <label htmlFor="videoFile">Arquivo de Vídeo (.mp4, .webm, .ogg)</label>
                <input
                  id="videoFile"
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime"
                  className="input"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={savingLesson}>
              {savingLesson ? 'Publicando...' : 'Publicar Aula'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
