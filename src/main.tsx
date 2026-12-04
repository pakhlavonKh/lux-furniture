import { createRoot } from "react-dom/client";
// Global styles first so that page/component stylesheets imported by App can override them.
import "./styles.css";
import "./styles/monako.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(<App />);
