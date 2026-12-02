const DEFAULT_API_BASE_URL = "https://" + "jsonplaceholder.typicode.com";

const apiBaseUrl = process.env.API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

export const environmentConfig = {
  apiBaseUrl: apiBaseUrl.replace(/\/+$/, ""),
} as const;
