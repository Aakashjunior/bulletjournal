// file: src/main.tsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css"; // ensure this path exists (or index.css)

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element not found. Make sure index.html contains <div id=\"root\"></div>");

const root = createRoot(rootEl);
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
