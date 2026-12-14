export const getBlobUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.VITE_BLOB_BASE_URL?.replace(/\/+$/, "");
  return `${base}/${path.replace(/^\/+/, "")}`;
};
