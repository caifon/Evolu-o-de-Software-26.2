import React from 'react';
import { getStoredToken } from '../services/api';

function toYouTubeEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }
    if (parsed.hostname === 'youtu.be') {
      const videoId = parsed.pathname.slice(1);
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export default function VideoPlayer({ courseId, lesson }) {
  if (!lesson) return null;

  if (lesson.videoType === 'upload') {
    const token = encodeURIComponent(getStoredToken() || '');
    const streamSrc = `/api/v1/courses/${courseId}/lessons/${lesson._id}/stream?token=${token}`;
    return (
      <div className="video-wrapper">
        <video key={lesson._id} controls preload="metadata" src={streamSrc}>
          Seu navegador não suporta reprodução de vídeo HTML5.
        </video>
      </div>
    );
  }

  if (lesson.videoType === 'url' && lesson.videoUrl) {
    const ytEmbed = toYouTubeEmbedUrl(lesson.videoUrl);
    if (ytEmbed) {
      return (
        <div className="video-wrapper">
          <iframe
            key={lesson._id}
            src={ytEmbed}
            title={lesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <div className="video-wrapper">
        <video key={lesson._id} controls preload="metadata" src={lesson.videoUrl}>
          Seu navegador não suporta reprodução de vídeo HTML5.
        </video>
      </div>
    );
  }

  return (
    <div className="card">
      <span className="badge">Aula em Texto</span>
      <p>{lesson.description || 'Sem conteúdo adicional cadastrado para esta aula.'}</p>
    </div>
  );
}
