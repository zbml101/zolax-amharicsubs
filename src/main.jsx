import React from "react";import {createRoot} from "react-dom/client";
import App from "./App";import "./styles.css";
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__pwa = e; window.dispatchEvent(new Event("pwa-ready")); });
if ("serviceWorker" in navigator && import.meta.env.PROD && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register("/sw.js").catch(() => {});
createRoot(document.getElementById("root")).render(<App/>);
