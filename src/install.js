import {useEffect, useState} from "react";
// "Install app" support: Chrome/Edge/Android offer a prompt, iPhone needs Share > Add to Home Screen.
export function useInstall() {
  const [ev, setEv] = useState(window.__pwa || null);
  useEffect(() => { const h = () => setEv(window.__pwa || null); window.addEventListener("pwa-ready", h); return () => window.removeEventListener("pwa-ready", h); }, []);
  const native = !!window.Capacitor?.isNativePlatform?.();
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const install = async () => { if (!ev) return; ev.prompt(); await ev.userChoice; window.__pwa = null; setEv(null); };
  return {canInstall: !native && !standalone && !!ev, ios: ios && !native && !standalone, install};
}
