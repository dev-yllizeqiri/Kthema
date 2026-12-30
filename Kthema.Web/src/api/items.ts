export async function submitItemWithPhotos(
  title: string,
  photos: File[],
  token?: string
) {
  const formData = new FormData();
  formData.append("title", title);

  for (const photo of photos) {
    formData.append("photos", photo);
  }

  const headers: HeadersInit = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch("/api/items", {
    method: "POST",
    headers,
    body: formData,
  });

  const rawText = await res.text();
  if (!res.ok) {
    throw new Error(`Gabim ${res.status}: ${rawText || "Dështoi ngarkimi i fotos"}`);
  }

  return rawText ? JSON.parse(rawText) : null;
}