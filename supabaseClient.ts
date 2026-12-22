export type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: { username?: string };
};

export type AuthSession = {
  access_token: string;
  user: AuthUser;
};

export type LeaderboardEntry = {
  user_id: string;
  username: string;
  score: number;
};

type AuthResponse = {
  access_token?: string;
  user?: AuthUser;
  session?: AuthSession | null;
  msg?: string;
  message?: string;
  error_description?: string;
  error?: string;
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function requireConfig(): { url: string; key: string } {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Online accounts are not configured. Follow SUPABASE_SETUP.md first.");
  }
  return { url: supabaseUrl, key: supabaseAnonKey };
}

async function request<T>(
  path: string,
  token: string | undefined,
  init: RequestInit = {},
): Promise<T> {
  const { url, key } = requireConfig();
  const response = await fetch(`${url}${path}`, {
    ...init,
    headers: {
      apikey: key,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) as T & AuthResponse : {} as T & AuthResponse;
  if (!response.ok) {
    throw new Error(data.msg ?? data.message ?? data.error_description ?? data.error ?? `Request failed (${response.status}).`);
  }
  return data;
}

export async function signUp(email: string, password: string, username: string): Promise<AuthSession | null> {
  const result = await request<AuthResponse>("/auth/v1/signup", undefined, {
    method: "POST",
    body: JSON.stringify({ email, password, data: { username } }),
  });
  if (result.session?.access_token) return result.session;
  if (result.access_token && result.user) return { access_token: result.access_token, user: result.user };
  return null;
}

export async function signIn(email: string, password: string): Promise<AuthSession> {
  const result = await request<AuthResponse>("/auth/v1/token?grant_type=password", undefined, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (!result.access_token || !result.user) throw new Error("Sign-in did not return a user session.");
  return { access_token: result.access_token, user: result.user };
}

export async function deleteAccount(token: string): Promise<void> {
  await request<unknown>("/functions/v1/delete-account", token, {
    method: "POST",
  });
}

export async function getProfile(userId: string, token: string): Promise<LeaderboardEntry | null> {
  const profiles = await request<LeaderboardEntry[]>(
    `/rest/v1/leaderboard_profiles?select=user_id,username,score&user_id=eq.${encodeURIComponent(userId)}&limit=1`,
    token,
  );
  return profiles[0] ?? null;
}

export async function createProfile(
  userId: string,
  username: string,
  token: string,
): Promise<void> {
  await request<unknown>("/rest/v1/leaderboard_profiles", token, {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ user_id: userId, username, score: 0 }),
  });
}

export async function updateUsername(userId: string, username: string, token: string): Promise<void> {
  await request<unknown>(
    `/rest/v1/leaderboard_profiles?user_id=eq.${encodeURIComponent(userId)}`,
    token,
    {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ username }),
    },
  );
}

export async function updateScore(userId: string, score: number, token: string): Promise<void> {
  await request<unknown>(
    `/rest/v1/leaderboard_profiles?user_id=eq.${encodeURIComponent(userId)}`,
    token,
    {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ score }),
    },
  );
}

export async function getLeaderboard(token: string): Promise<LeaderboardEntry[]> {
  return request<LeaderboardEntry[]>(
    "/rest/v1/leaderboard_profiles?select=user_id,username,score&order=score.desc,username.asc&limit=100",
    token,
  );
}
