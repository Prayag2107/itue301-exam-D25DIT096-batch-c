const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export async function apiRequest(path, { token, signal, method = "GET", body } = {}) {
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    signal,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const responseText = await response.text();
  let responseBody = null;
  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid response.");
      }
      responseBody = { message: responseText };
    }
  }

  if (!response.ok) {
    const error = new Error(responseBody?.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return responseBody;
}

export function unwrapApiData(responseBody) {
  let data = responseBody;
  while (data && !Array.isArray(data) && data.data !== undefined) {
    data = data.data;
  }
  return data;
}
