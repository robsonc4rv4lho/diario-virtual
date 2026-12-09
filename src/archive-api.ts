import superjson from "superjson";
async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/_api/${path}`, { method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : superjson.stringify(body) });
  const result = superjson.parse<any>(await response.text());
  if (!response.ok) throw new Error(result?.error || result?.message || "Não foi possível concluir a operação.");
  return result as T;
}
export const getEntries = () => request<{ entries: any[] }>("archive_entries");
export const postEntry = (input: { entryDate: string; title: string; bodyHtml: string; excerpt: string; movementIndex: number }) => request<{ entry: any }>("archive_entries", "POST", input);
export const postEntryMedia = (input: { entryId: string; title: string; url: string }) => request<{ mediaItems: any[] }>("archive_media", "POST", input);
export async function postEntryPhotoPresign(input: { entryId: string; filename: string; contentType: string; sizeBytes: number }) {
  const result = await request<{ path: string; signedUrl: string }>("archive_photo_presign", "POST", input);
  return { filename: result.path, presignedUrl: result.signedUrl, headers: { "Content-Type": input.contentType } };
}
export const postEntryPhotoAttach = (input: { entryId: string; filename: string; title: string }) => request<{ mediaItems: any[] }>("archive_photo_attach", "POST", { entryId: input.entryId, path: input.filename, title: input.title });

export const postArchiveImport = (entries: unknown[]) => request<{ success: boolean; received: number; imported: number }>("archive_import", "POST", { entries });
