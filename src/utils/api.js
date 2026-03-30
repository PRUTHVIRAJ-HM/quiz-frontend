const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const raw = await res.text();

    try {
      const parsed = JSON.parse(raw);
      const message = parsed?.message || parsed?.error || `API error: ${res.status}`;
      throw new Error(message);
    } catch {
      throw new Error(raw || `API error: ${res.status}`);
    }
  }

  return res.json();
}

export function getAuthHeaders(userRole, userId) {
  return {
    userrole: userRole,
    userid: userId,
  };
}
