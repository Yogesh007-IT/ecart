import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5002/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json", // ✅ make sure JSON is sent
    },
});

export default api;
