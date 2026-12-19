async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(body?.error || `Request failed with ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export const api = {
  listProfiles: () => request('/profiles'),
  createProfile: (profile) => request('/profiles', { method: 'POST', body: JSON.stringify(profile) }),
  generate: (profileId, questionCount) => request('/practice/generate', { method: 'POST', body: JSON.stringify({ profileId, questionCount }) }),
  review: (payload) => request('/practice/review', { method: 'POST', body: JSON.stringify(payload) }),
  listReviews: (profileId) => request(`/profiles/${profileId}/reviews`),
  listSets: (profileId) => request(`/profiles/${profileId}/practice-sets`),
};
