import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./auth.jsx";
import { FavoritesProvider } from "./favorites.jsx";
import { FiltersProvider } from "./filters.jsx";
import "./App.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <FavoritesProvider>
        <FiltersProvider>
          <App />
        </FiltersProvider>
      </FavoritesProvider>
    </AuthProvider>
  </StrictMode>
);
