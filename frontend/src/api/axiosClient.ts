import axios from "axios";

// Using the VITE_API_URL or defaulting to localhost:3000
const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json",
    },
});
