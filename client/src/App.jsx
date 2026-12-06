import { useState } from "react";
import SearchView from "./components/SearchView.jsx";
import BrowseView from "./components/BrowseView.jsx";
import LocationDetail from "./components/LocationDetail.jsx";
import FavoritesView from "./components/FavoritesView.jsx";
import { RegisterForm, SignInForm } from "./components/AuthForms.jsx";
import { useAuth } from "./auth.jsx";
import { locationIdFromPath, navigate, usePath } from "./navigation.js";

const VIEWS = {
  search: { label: "Search", path: "/" },
  browse: { label: "Browse", path: "/browse" },
  favorites: { label: "Favorites", path: "/favorites" },
};

const AUTH_PAGES = { "/sign-in": SignInForm, "/register": RegisterForm };

function AccountControls({ path }) {
  const { session, signOut } = useAuth();
  if (session) {
    return (
      <div className="account">
        <span className="account-name">{session.user.username}</span>
        <button type="button" className="link-button" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }
  if (AUTH_PAGES[path]) return null;
  return (
    <div className="account">
      <button
        type="button"
        className="link-button"
        onClick={() => navigate("/sign-in", { returnTo: window.location.pathname })}
      >
        Sign in
      </button>
    </div>
  );
}

function viewFromPath(path) {
  return Object.keys(VIEWS).find((key) => VIEWS[key].path === path) ?? null;
}

export default function App() {
  const path = usePath();
  const locationId = locationIdFromPath(path);
  const pathView = viewFromPath(path);
  const AuthPage = AUTH_PAGES[path];
  const listHidden = Boolean(locationId || AuthPage);
  const [listView, setListView] = useState(pathView ?? "search");
  if (pathView && pathView !== listView) setListView(pathView);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Spot 2 Study</h1>
        <nav className="view-tabs" aria-label="Views">
          {Object.entries(VIEWS).map(([key, { label, path: viewPath }]) => {
            const active = !listHidden && listView === key;
            return (
              <button
                key={key}
                type="button"
                className={active ? "view-tab active" : "view-tab"}
                aria-current={active ? "page" : undefined}
                onClick={() => path !== viewPath && navigate(viewPath)}
              >
                {label}
              </button>
            );
          })}
        </nav>
        <AccountControls path={path} />
      </header>
      <main>
        {/* Views stay mounted so their results are kept when switching or opening a detail; filters are shared (US-12). */}
        <div hidden={listHidden || listView !== "search"}>
          <SearchView />
        </div>
        <div hidden={listHidden || listView !== "browse"}>
          <BrowseView />
        </div>
        <div hidden={listHidden || listView !== "favorites"}>
          <FavoritesView />
        </div>
        {locationId && <LocationDetail locationId={locationId} />}
        {AuthPage && <AuthPage />}
      </main>
    </div>
  );
}
