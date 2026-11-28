import useAuth from "../hooks/useAuth";

export default function MapPage() {
  const { user, signOut } = useAuth();

  return (
    <main style={{ padding: 24 }}>
      <h2>Mapa (próximo paso)</h2>
      <p>Sesión: {user.email}</p>
      <button className="btn" onClick={signOut}>Salir</button>
    </main>
  );
}