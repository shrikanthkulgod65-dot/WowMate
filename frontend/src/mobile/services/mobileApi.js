
const API_BASE_URL = "https://wowmate-backend.vercel.app/api";

const TOKEN_KEY = "wowmate_mobile_token";
const USER_KEY = "wowmate_mobile_user";

// Save mobile login details separately from the website login.
export function saveMobileSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getMobileToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getMobileUser() {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function logoutMobileUser() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Common API request function.
async function request(endpoint, options = {}, requiresAuth = false) {
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getMobileToken();

    if (!token) {
      throw new Error("Please log in to continue.");
    }

    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Unable to connect to WowMate server. Please check your internet connection.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status}).`);
  }

  return data;
}

// REGISTER
export async function registerMobileUser({ fullName, email, password, mobile }) {
  const data = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      ...(mobile ? { mobile: mobile.trim() } : {}),
    }),
  });

  if (data.token) {
    saveMobileSession(data.token, data.user);
  }

  return data;
}

// LOGIN
export async function loginMobileUser({ email, password }) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  if (data.token) {
    saveMobileSession(data.token, data.user);
  }

  return data;
}

// DISCOVER PROFILES
export async function discoverMobileProfiles(params = {}) {
  const query = new URLSearchParams(params).toString();

  return request(
    `/profile/discover${query ? `?${query}` : ""}`,
    { method: "GET" }
  );
}

// GET MY PROFILE
export async function getMyMobileProfile() {
  return request("/profile/me", { method: "GET" }, true);
}

// UPDATE MY PROFILE
export async function updateMyMobileProfile(profileData) {
  return request(
    "/profile/me",
    {
      method: "PUT",
      body: JSON.stringify(profileData),
    },
    true
  );
}

// UPLOAD PROFILE PHOTO
export async function uploadMobileProfilePhoto(photoFile) {
  const formData = new FormData();
  formData.append("photo", photoFile);

  return request(
    "/profile/me/photo",
    {
      method: "POST",
      body: formData,
    },
    true
  );
}

// SEND INTEREST
export async function sendMobileInterest(receiverId) {
  return request(
    "/interests",
    {
      method: "POST",
      body: JSON.stringify({ receiverId }),
    },
    true
  );
}

// SENT INTERESTS
export async function getSentMobileInterests() {
  return request("/interests/sent", { method: "GET" }, true);
}

// RECEIVED INTERESTS
export async function getReceivedMobileInterests() {
  return request("/interests/received", { method: "GET" }, true);
}

// ACCEPT OR REJECT INTEREST
export async function respondToMobileInterest(interestId, status) {
  if (!["accepted", "rejected"].includes(status)) {
    throw new Error("Status must be accepted or rejected.");
  }

  return request(
    `/interests/${interestId}/respond`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    true
  );
}

// CANCEL SENT INTEREST
export async function cancelMobileInterest(interestId) {
  return request(
    `/interests/${interestId}`,
    { method: "DELETE" },
    true
  );
}
