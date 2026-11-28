import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import AuthProvider from "./contexts/AuthProvider";
import ReportesProvider from "./contexts/ReportesProvider";
import PointProvider from "./contexts/PointProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ReportesProvider>
        <PointProvider>
          <App />
        </PointProvider>
      </ReportesProvider>
    </AuthProvider>
  </StrictMode>
);