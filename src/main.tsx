import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { bootReadingPreferences } from "./hooks/useReadingPreferences";
import { reloadOnceForChunkError } from "./lib/lazyWithReload";
import { RootErrorBoundary } from "./components/system/RootErrorBoundary";

bootReadingPreferences();

// chunk antigo depois de publicação nova: recarrega uma vez (com trava anti-loop)
window.addEventListener("vite:preloadError", (event) => {
  if (reloadOnceForChunkError((event as Event & { payload?: unknown }).payload)) event.preventDefault();
});

createRoot(document.getElementById("root")!).render(
  <RootErrorBoundary scope="root">
    <App />
  </RootErrorBoundary>,
);
