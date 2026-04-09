const API_URL = "https://scisage-backend-production.up.railway.app";
const STUDENT_ID = "student_001"; // Phase 3 will replace with real auth

export async function checkHealth() {
  const res = await fetch(`${API_URL}/health`);
  return res.json();
}

export async function sendChat({ messages, lesson, hintsUsed }) {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      student_id: STUDENT_ID,
      lesson,
      hints_used: hintsUsed,
      messages: messages.map((m) => ({
        role: m.role,
        text: m.text || "",
        image: m.image || null,
        imageType: m.imageType || null,
      })),
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || `Server error ${res.status}`);
  }
  return res.json(); // { reply, sources, has_context }
}

export async function uploadPDF({ uri, name, lesson }) {
  const formData = new FormData();
  formData.append("file", { uri, name, type: "application/pdf" });
  formData.append("student_id", STUDENT_ID);
  formData.append("lesson", lesson);

  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || "Upload failed");
  }
  return res.json(); // { doc_id, chunks_created, pages_processed, message }
}
