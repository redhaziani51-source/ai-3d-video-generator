'use client';
import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Connect directly to your live database node
const SUPABASE_URL = "https://supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpY2RidWxxc2RzeWd2bnZ0ZWZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNjU5MzAsImV4cCI6MjExMTc0MTkzMH0.22BQeeUe1Q8w7E9dqrqAqzEg464GaYxQ9srztXmK9gU";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState(null);
  const [status, setStatus] = useState('idle');

  const handleGenerate = async () => {
    if (!prompt) return;
    setStatus('loading');
    setVideoUrl(null);

    // Insert task row into your table
    const { data, error } = await supabase
      .from('video_jobs')
      .insert([{ prompt: prompt, status: 'pending' }])
      .select();

    if (error) {
      console.error(error);
      setStatus('idle');
      return;
    }

    const jobId = data[0].id;

    // Realtime listener channel waiting for Colab's complete update signal
    const channel = supabase
      .channel(`job-${jobId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'video_jobs', filter: `id=eq.${jobId}` }, (payload) => {
        if (payload.new.status === 'completed') {
          setVideoUrl(payload.new.video_url);
          setStatus('ready');
          supabase.removeChannel(channel);
        }
      })
      .subscribe();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'sans-serif', padding: '1rem' }}>
      <div style={{ background: '#1e1e24', padding: '2.5rem', borderRadius: '16px', width: '100%', maxWidth: '450px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', textAlign: 'center', boxSizing: 'border-box' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: '#FF5E62' }}>AI 3D Video Studio</h1>
        <textarea
          placeholder="Describe your animation script (e.g., A 3D character walking...)"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          style={{ width: '100%', height: '100px', borderRadius: '8px', padding: '12px', background: '#121214', border: '1px solid #333', color: '#fff', fontSize: '1rem', resize: 'none', marginBottom: '1.5rem', boxSizing: 'border-box' }}
        />
        <button
          onClick={handleGenerate}
          disabled={status === 'loading'}
          style={{ width: '100%', padding: '14px', borderRadius: '8px', background: status === 'loading' ? '#444' : 'linear-gradient(45deg, #FF5E62, #FF9966)', color: '#fff', fontSize: '1rem', fontWeight: 'bold', border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer' }}
        >
          {status === 'loading' ? '🎬 AI Rendering Video...' : 'Generate 3D Animation'}
        </button>
        {status === 'ready' && videoUrl && (
          <div style={{ marginTop: '2rem' }}>
            <p style={{ color: '#00E676', fontWeight: 'bold', marginBottom: '1rem' }}>✨ Generation Complete!</p>
            <video src={videoUrl} controls style={{ width: '100%', borderRadius: '8px', border: '1px solid #444' }} />
          </div>
        )}
      </div>
    </div>
  );
}
