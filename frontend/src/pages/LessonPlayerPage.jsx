import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import VideoPlayer from '../components/VideoPlayer';

export default function LessonPlayerPage() {
  const { courseId, lessonId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessonData, setLessonData] = useState(null);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState(false);

  async function loadData() {
    setError('');
    try {
      const [courseRes, lessonRes] = await Promise.all([
        apiRequest(`/courses/${courseId}`),
        apiRequest(`/courses/${courseId}/lessons/${lessonId}`)
      ]);
      setCourse(courseRes.course);
      setLessonData(lessonRes);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [courseId, lessonId]);

  async function handleComplete() {
    setMarking(true);
    try {
      const res = await apiRequest(`/courses/${courseId}/lessons/${lessonId}/complete`, {
        method: 'POST'
      });
      setLessonData((prev) => ({ ...prev, progress: res.progress }));
    } catch (err) {
      setError(err.message);
    } finally {
      setMarking(false);
    }
  }

  if (error) {
    return (
      <div className="container main-content">
        <div className="alert alert-error">{error}</div>
        <Link to={`/courses/${courseId}`} className="btn btn-secondary">Voltar ao curso</Link>
      </div>
    );
  }

  if (!lessonData || !course) {
    return <div className="container main-content"><p className="muted">Carregando vídeo-aula...</p></div>;
  }

  const { lesson, progress } = lessonData;
  const isCompleted = progress?.completedLessonIds?.includes(lesson._id);

  return (
    <div className="container main-content">
      <div style={{ marginBottom: '1rem' }}>
        <Link to={`/courses/${courseId}`} className="nav-link">
          ← Voltar para {course.title}
        </Link>
      </div>

      <div className="video-layout">
        <div>
          <VideoPlayer courseId={courseId} lesson={lesson} />

          <div className="card" style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <span className="badge">Aula {lesson.number}</span>
                <h1 style={{ marginTop: '0.4rem' }}>{lesson.title}</h1>
              </div>

              <button
                type="button"
                onClick={handleComplete}
                disabled={marking || isCompleted}
                className={`btn ${isCompleted ? 'btn-success' : 'btn-primary'}`}
              >
                {isCompleted ? 'Aula Concluída ✓' : marking ? 'Salvando...' : 'Marcar como Concluída'}
              </button>
            </div>

            {lesson.description && <p className="muted">{lesson.description}</p>}
          </div>
        </div>

        <aside className="card" style={{ alignSelf: 'start' }}>
          <h3>Aulas do Curso</h3>
          {progress && (
            <div>
              <p className="muted">Progresso: {progress.percentage}%</p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress.percentage}%` }} />
              </div>
            </div>
          )}

          <div className="lesson-list" style={{ marginTop: '0.5rem' }}>
            {course.lessons.map((item) => {
              const active = item._id === lesson._id;
              const done = progress?.completedLessonIds?.includes(item._id);
              return (
                <Link
                  key={item._id}
                  to={`/courses/${courseId}/lessons/${item._id}`}
                  className="lesson-item"
                  style={{
                    borderColor: active ? 'var(--primary)' : undefined,
                    background: active ? 'rgba(99, 102, 241, 0.14)' : undefined
                  }}
                >
                  <span>
                    {item.number}. {item.title}
                  </span>
                  {done && <span className="badge badge-success">✓</span>}
                </Link>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
