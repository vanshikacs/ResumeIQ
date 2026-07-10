import axios from "axios";

const DEFAULT_BACKEND_URL = "http://localhost:8001";

function normalizeBackendUrl(value) {
    if (!value) return DEFAULT_BACKEND_URL;
    return value.replace(/\/$/, "");
}

const BACKEND_URL = normalizeBackendUrl(process.env.REACT_APP_BACKEND_URL);
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
    baseURL: API,
    timeout: 120000,
});

export async function analyzeResume(file) {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post("/analyze", form, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
}

export async function fetchHistory() {
    const { data } = await api.get("/history");
    return data;
}

export async function fetchResume(id) {
    const { data } = await api.get(`/resume/${id}`);
    return data;
}

export async function deleteResume(id) {
    const { data } = await api.delete(`/resume/${id}`);
    return data;
}

export function reportUrl(id) {
    return `${API}/report/${id}`;
}
