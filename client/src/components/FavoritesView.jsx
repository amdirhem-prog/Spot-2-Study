import { useAuth } from "../auth.jsx";
import { useFavorites } from "../favorites.jsx";
import AuthPrompt from "./AuthPrompt.jsx";
import LocationList from "./LocationList.jsx";

// View saved favorites (T-10.3): one list of the signed-in student's saved locations.
export default function FavoritesView() {
  const { session } = useAuth();
  const { favorites, error } = useFavorites();

  return (
    <section className="view">
      <h2>Favorites</h2>
      {session ? (
        <LocationList
          locations={(favorites ?? []).map((favorite) => favorite.location)}
          loading={favorites === undefined}
          error={error}
          emptyMessage="You haven't saved any study locations yet."
        />
      ) : (
        <AuthPrompt action="see your saved favorites" />
      )}
    </section>
  );
}
