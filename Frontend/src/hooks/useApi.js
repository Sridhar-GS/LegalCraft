import axios from "axios";

export function useApi(token) {
    const baseUrl =
        import.meta?.env?.VITE_API_BASE_URL?.trim() ||
        (typeof window !== "undefined" ? `${window.location.origin.replace(/:\d+$/, ":8000")}` : "");
    const client = axios.create({ baseURL: baseUrl });
    client.interceptors.request.use((config) => {
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    });

    client.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
                console.error("Network connection lost. Please check your internet or server status.");
                // TODO: Trigger global toast here once implemented
            }

            if (error.response?.status === 401) {
                localStorage.removeItem("lc_token");
                localStorage.removeItem("lc_user");
                if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
                    window.location.href = "/login";
                }
            }
            return Promise.reject(error);
        }
    );
    return {
        baseUrl,
        client,
        async login(email, password) {
            const { data } = await client.post("/api/auth/login", { email, password });
            return data;
        },
        async signup(email, password) {
            const { data } = await client.post("/api/auth/signup", { email, password });
            return data;
        },
        async changePassword(oldPassword, newPassword) {
            const { data } = await client.post("/api/auth/change-password", { old_password: oldPassword, new_password: newPassword });
            return data;
        },
        async fetchDocuments() {
            const { data } = await client.get("/api/documents/");
            return data;
        },
        async fetchDocumentStatus(docId) {
            const { data } = await client.get(`/api/documents/${docId}/status`);
            return data;
        },
        async fetchSummary(docId) {
            const { data } = await client.get(`/api/documents/${docId}/summary`);
            return data;
        },
        async fetchDocument(docId) {
            const { data } = await client.get(`/api/documents/${docId}`);
            return data;
        },
        async presignUpload(filename, contentType) {
            const { data } = await client.post(`/api/documents/presign-upload`, null, {
                params: { filename, content_type: contentType },
            });
            return data;
        },
        async processPresigned(key, filename) {
            const { data } = await client.post(`/api/documents/process-presigned`, { key, filename });
            return data;
        },
        async presignDownload(docId) {
            const { data } = await client.get(`/api/documents/${docId}/presign-download`);
            return data;
        },
        async fetchAdminUsers() {
            const { data } = await client.get(`/api/admin/users`);
            return data;
        },
        async fetchAdminUserDocuments(userId) {
            const { data } = await client.get(`/api/admin/users/${userId}/documents`);
            return data;
        },
        async fetchAdminAnalytics() {
            const { data } = await client.get(`/api/admin/documents/analytics`);
            return data;
        },
        async adminChat(docId, question) {
            const { data } = await client.post(`/api/admin/documents/${docId}/chat`, { question });
            return data;
        },
        async generateDraft(docType, variables) {
            const { data } = await client.post(`/api/documents/draft`, { doc_type: docType, variables });
            return data;
        },
        async deleteDocument(docId) {
            const { data } = await client.delete(`/api/documents/${docId}`);
            return data;
        },
        async uploadDocument(file) {
            const form = new FormData();
            form.append("file", file);
            const { data } = await client.post("/api/documents/", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return data;
        },
        async streamChat(docId, question, onChunk) {
            const resp = await fetch(`${baseUrl}/api/chat/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                },
                body: JSON.stringify({ doc_id: Number(docId), question }),
            });
            if (!resp.ok) throw new Error("Chat request failed");

            if (resp.body) {
                const reader = resp.body.getReader();
                const decoder = new TextDecoder();
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    onChunk(decoder.decode(value, { stream: true }));
                }
            }
        },
    };
}
