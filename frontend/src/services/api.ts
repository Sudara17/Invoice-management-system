export const API_URL = import.meta.env.VITE_API_URL || "";

/**
 * Helper to ensure a given URL path (e.g., /api/... or /uploads/...)
 * is prefixed with the backend API_URL for production requests.
 * In local dev (where VITE_API_URL is empty), it returns the path as-is,
 * relying on the Vite dev server proxy.
 */
export const getApiUrl = (path: string): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  // Remove leading slash if it exists to avoid double slashes,
  // since API_URL shouldn't end with a slash, but just in case.
  const cleanPath = path.startsWith("/") ? path.substring(1) : path;

  return API_URL ? `${API_URL}/${cleanPath}` : `/${cleanPath}`;
};

/**
 * Helper to format asset URLs like logos.
 */
export const getAssetUrl = (path?: string | null): string => {
  if (!path) return "";
  return getApiUrl(path);
};

// You can expand this file with typed service calls later.
export const api = {
  get: () => Promise.resolve(),
};
