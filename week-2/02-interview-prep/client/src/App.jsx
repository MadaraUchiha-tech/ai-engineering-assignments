import React, { useEffect, useState } from 'react';
import { api } from './api.js';

const EMPTY_PROFILE = { role: 'Frontend Developer', experienceLevel: 'Intermediate', topics: 'JavaScript, React, browser APIs' };

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [form, setForm] = useState(EMPTY_PROFILE);
  const [selectedId, setSelectedId] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [questionSet, setQuestionSet] = useState(null);
  const [question, setQuestion] = useState('Explain closures and give one practical use.');
  const [answer, setAnswer] = useState('');
  const [reviews, setReviews] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadProfiles() {
    const list = await api.listProfiles();
    setProfiles(list);
    if (!selectedId && list.length) setSelectedId(list[0]._id);
  }

  async function loadReviews(id) {
    if (!id) return setReviews([]);
    setReviews(await api.listReviews(id));
  }

  useEffect(() => { loadProfiles().catch((e) => setError(e.message)); }, []);
  useEffect(() => { loadReviews(selectedId).catch((e) => setError(e.message)); }, [selectedId]);

  async function onCreateProfile(event) {
    event.preventDefault();
    setError(''); setNotice(''); setBusy('profile');
    try {
      const profile = await api.createProfile({
        role: form.role,
        experienceLevel: form.experienceLevel,
        topics: form.topics.split(',').map((t) => t.trim()).filter(Boolean),
      });
      await loadProfiles();
      setSelectedId(profile._id);
      setNotice('Profile saved.');
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  async function onGenerate() {
    if (!selectedId) return;
    setError(''); setNotice(''); setBusy('generate'); setQuestionSet(null);
    try {
      const set = await api.generate(selectedId, Number(questionCount));
      setQuestionSet(set);
      setNotice('Question set generated and saved.');
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  async function onReview(event) {
    event.preventDefault();
    if (!selectedId) return;
    setError(''); setNotice(''); setBusy('review');
    try {
      const review = await api.review({ profileId: selectedId, question, answer });
      setNotice('Feedback saved.');
      setAnswer('');
      await loadReviews(selectedId);
      return review;
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  return (
    <main>
      <h1>Interview Preparation Workspace</h1>
      <p className="lede">Save a target role, generate practice questions, and keep every evaluated answer.</p>

      <section className="card">
        <h2>1. Preparation profile</h2>
        <form onSubmit={onCreateProfile} className="grid">
          <label>Role<input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></label>
          <label>Experience level
            <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label>Topics (comma separated)<input value={form.topics} onChange={(e) => setForm({ ...form, topics: e.target.value })} /></label>
          <button type="submit" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving...' : 'Save profile'}</button>
        </form>
        <label className="select-row">Active profile
          <select value={selectedId} onChange={(e) => { setSelectedId(e.target.value); setQuestionSet(null); }}>
            <option value="">Select a profile</option>
            {profiles.map((p) => <option key={p._id} value={p._id}>{p.role} - {p.experienceLevel}</option>)}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>2. Practice questions</h2>
        <div className="row">
          <label>Questions
            <input type="number" min="1" max="10" value={questionCount} onChange={(e) => setQuestionCount(e.target.value)} />
          </label>
          <button onClick={onGenerate} disabled={!selectedId || busy === 'generate'}>{busy === 'generate' ? 'Generating...' : 'Generate questions'}</button>
        </div>
        {questionSet && <pre data-testid="questions">{questionSet.questionsText}</pre>}
      </section>

      <section className="card">
        <h2>3. Answer and get feedback</h2>
        <form onSubmit={onReview}>
          <label>Question<textarea rows="2" value={question} onChange={(e) => setQuestion(e.target.value)} /></label>
          <label>Your answer<textarea rows="5" value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
          <button type="submit" disabled={!selectedId || !answer.trim() || busy === 'review'}>{busy === 'review' ? 'Evaluating...' : 'Evaluate answer'}</button>
        </form>
      </section>

      <section className="card">
        <h2>4. Feedback history</h2>
        {reviews.length === 0 ? <p className="muted">No saved feedback for this profile yet.</p> : (
          <ul className="plans">
            {reviews.map((review) => (
              <li key={review._id}>
                <strong>{review.question}</strong>
                <p className="muted">{new Date(review.createdAt).toLocaleString()}</p>
                <pre>{review.feedback}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>

      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
