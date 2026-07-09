let HOST = typeof window !== "undefined" ? window.location.hostname : "127.0.0.1";
if (HOST === "localhost") HOST = "127.0.0.1";
export const API_URL = `http://${HOST}:8000/query`;

export type QueryResponse = { answer: string };

export async function queryAssistant(question: string, signal?: AbortSignal): Promise<string> {
  console.log(`Fetching: ${API_URL}`);
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });
  if (!res.ok) {
    let errorDetail = "";
    try {
      const errorData = await res.json();
      errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
    } catch {
      errorDetail = res.statusText || `Status ${res.status}`;
    }
    throw new Error(`${errorDetail} (${res.status})`);
  }
  const data = (await res.json()) as Partial<QueryResponse> & Record<string, unknown>;
  return (data.answer as string) ?? (data.response as string) ?? JSON.stringify(data);
}
