const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToken = () => localStorage.getItem('token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

// ── Auth ─────────────────────────────────────────────────────────────
export const authAPI = {
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Login failed');
    return res.json();
  },

  register: async (username: string, email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Registration failed');
    return res.json();
  },

  getMe: async (token: string) => {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  },
};

// ── Conversations ─────────────────────────────────────────────────────
export const conversationAPI = {
  getConversations: async () => {
    const res = await fetch(`${API_URL}/conversations`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch conversations');
    return res.json();
  },

  createConversation: async (participantId: string) => {
    const res = await fetch(`${API_URL}/conversations`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ participantId }),
    });
    if (!res.ok) throw new Error('Failed to create conversation');
    return res.json();
  },

  getUsers: async () => {
    const res = await fetch(`${API_URL}/conversations/users`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },
};

// ── Messages ──────────────────────────────────────────────────────────
export const messageAPI = {
  getMessages: async (conversationId: string) => {
    const res = await fetch(`${API_URL}/messages/${conversationId}`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch messages');
    return res.json();
  },

  sendMessage: async (conversationId: string, text: string) => {
    const res = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ conversationId, text }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },
};
