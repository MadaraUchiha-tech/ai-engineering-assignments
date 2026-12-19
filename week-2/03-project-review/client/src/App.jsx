import React, { useEffect, useState } from 'react';
import { api } from './api.js';

const DEFAULT_RUBRIC = {
  title: 'Week 2 MERN project rubric',
  criteriaText: 'Functionality: core feature works end to end\nValidation: invalid input rejected before the model\nError handling: provider and database failures handled\nCode organization: models, services, controllers separated',
  assignmentInstructions: 'Build an Express and React app with MongoDB persistence and one AI-assisted feature. Validate input in JavaScript before calling the model.',
};

const DEFAULT_SUBMISSION = {
  projectName: 'CampusStore milestone 3',
  summary: 'Express API with three routes and a React page. Screenshots of two successful requests are included. No negative test cases are shown.',
  codeExcerpt: 'app.post("/api/items", async (req, res) => { const item = await Item.create(req.body); res.status(201).json(item); });',
};

export default function App() {
  const [rubrics, setRubrics] = useState([]);
  const [rubricForm, setRubricForm] = useState(DEFAULT_RUBRIC);
  const [submissions, setSubmissions] = useState([]);
  const [submissionForm, setSubmissionForm] = useState(DEFAULT_SUBMISSION);
  const [selectedRubricId, setSelectedRubricId] = useState('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState('');
  const [reviews, setReviews] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadRubrics() {
    const list = await api.listRubrics();
    setRubrics(list);
    if (!selectedRubricId && list.length) setSelectedRubricId(list[0]._id);
  }
  async function loadSubmissions() {
    const list = await api.listSubmissions();
    setSubmissions(list);
    if (!selectedSubmissionId && list.length) setSelectedSubmissionId(list[0]._id);
  }
  async function loadReviews(id) {
    if (!id) return setReviews([]);
    setReviews(await api.listReviews(id));
  }

  useEffect(() => { loadRubrics().catch((e) => setError(e.message)); }, []);
  useEffect(() => { loadSubmissions().catch((e) => setError(e.message)); }, []);
  useEffect(() => { loadReviews(selectedSubmissionId).catch((e) => setError(e.message)); }, [selectedSubmissionId]);

  async function onCreateRubric(event) {
    event.preventDefault();
    setError(''); setNotice(''); setBusy('rubric');
    try {
      const criteria = rubricForm.criteriaText.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
        const [name, ...rest] = line.split(':');
        return { name: name.trim(), description: rest.join(':').trim() || name.trim() };
      });
      const rubric = await api.createRubric({ title: rubricForm.title, criteria, assignmentInstructions: rubricForm.assignmentInstructions });
      await loadRubrics();
      setSelectedRubricId(rubric._id);
      setNotice('Rubric saved.');
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  async function onCreateSubmission(event) {
    event.preventDefault();
    setError(''); setNotice(''); setBusy('submission');
    try {
      const submission = await api.createSubmission({ ...submissionForm, rubricId: selectedRubricId });
      await loadSubmissions();
      setSelectedSubmissionId(submission._id);
      setNotice('Submission saved.');
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  async function onDraft() {
    if (!selectedSubmissionId) return;
    setError(''); setNotice(''); setBusy('draft');
    try {
      const review = await api.draftReview(selectedSubmissionId);
      setDraft(review.draftFeedback);
      setNotice('Draft generated. Nothing is released until you approve it.');
      await loadReviews(selectedSubmissionId);
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  async function onApprove(reviewId) {
    setError(''); setNotice(''); setBusy('approve');
    try {
      const text = draft || reviews.find((r) => r._id === reviewId)?.draftFeedback || '';
      await api.approve(reviewId, text);
      setNotice('Review approved and released to the student view.');
      setDraft('');
      await loadReviews(selectedSubmissionId);
      await loadSubmissions();
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  return (
    <main>
      <h1>Project Submission Review Dashboard</h1>
      <p className="lede">Rubric in, AI draft out, instructor approval before anything is released.</p>

      <section className="card">
        <h2>1. Rubric</h2>
        <form onSubmit={onCreateRubric}>
          <label>Title<input value={rubricForm.title} onChange={(e) => setRubricForm({ ...rubricForm, title: e.target.value })} /></label>
          <label>Criteria (one per line, "Name: description")
            <textarea rows="5" value={rubricForm.criteriaText} onChange={(e) => setRubricForm({ ...rubricForm, criteriaText: e.target.value })} />
          </label>
          <label>Assignment instructions
            <textarea rows="3" value={rubricForm.assignmentInstructions} onChange={(e) => setRubricForm({ ...rubricForm, assignmentInstructions: e.target.value })} />
          </label>
          <button type="submit" disabled={busy === 'rubric'}>{busy === 'rubric' ? 'Saving...' : 'Save rubric'}</button>
        </form>
        <label className="select-row">Active rubric
          <select value={selectedRubricId} onChange={(e) => setSelectedRubricId(e.target.value)}>
            <option value="">Select a rubric</option>
            {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>2. Submission</h2>
        <form onSubmit={onCreateSubmission}>
          <label>Project name<input value={submissionForm.projectName} onChange={(e) => setSubmissionForm({ ...submissionForm, projectName: e.target.value })} /></label>
          <label>Summary<textarea rows="3" value={submissionForm.summary} onChange={(e) => setSubmissionForm({ ...submissionForm, summary: e.target.value })} /></label>
          <label>Code excerpt<textarea rows="3" value={submissionForm.codeExcerpt} onChange={(e) => setSubmissionForm({ ...submissionForm, codeExcerpt: e.target.value })} /></label>
          <button type="submit" disabled={!selectedRubricId || busy === 'submission'}>{busy === 'submission' ? 'Saving...' : 'Save submission'}</button>
        </form>
        <label className="select-row">Submission to review
          <select value={selectedSubmissionId} onChange={(e) => { setSelectedSubmissionId(e.target.value); setDraft(''); }}>
            <option value="">Select a submission</option>
            {submissions.map((s) => <option key={s._id} value={s._id}>{s.projectName} - {s.status}</option>)}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>3. Draft review</h2>
        <button onClick={onDraft} disabled={!selectedSubmissionId || busy === 'draft'}>{busy === 'draft' ? 'Drafting...' : 'Generate AI draft'}</button>
        {draft && (
          <div className="preview">
            <label>Instructor editable draft
              <textarea rows="12" value={draft} onChange={(e) => setDraft(e.target.value)} />
            </label>
          </div>
        )}
      </section>

      <section className="card">
        <h2>4. Reviews</h2>
        {reviews.length === 0 ? <p className="muted">No reviews for this submission yet.</p> : (
          <ul className="plans">
            {reviews.map((review) => (
              <li key={review._id}>
                <strong>{review.status === 'approved' ? 'Approved' : 'Draft'}</strong> - {new Date(review.createdAt).toLocaleString()}
                <pre>{review.status === 'approved' ? review.finalFeedback : review.draftFeedback}</pre>
                {review.status === 'draft' && (
                  <button onClick={() => onApprove(review._id)} disabled={busy === 'approve'}>Approve and release</button>
                )}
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
