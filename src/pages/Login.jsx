import { useState } from "react";
import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "./Login.css";

export default function Login() {
  const { user, signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const isLogin = mode === "login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);

    const { data, error: err } = isLogin
      ? await signIn(email, password)
      : await signUp(email, password);

    setBusy(false);

    if (err) {
      setError(err.message);
      return;
    }
    if (!isLogin && !data.session) {
      setInfo("Cuenta creada. Revisa tu correo para confirmarla.");
    }
  };

  return (
    <main className="login">
      <div className="login-hero">
        <span className="login-pin">📍</span>
        <h1>Campus Alerta</h1>
        <p>Reporta puntos del campus que necesitan atención.</p>
      </div>

      <form className="login-card" onSubmit={handleSubmit}>
        <h2>{isLogin ? "Ingresar" : "Crear cuenta"}</h2>

        <label>
          Correo
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />
        </label>

        {error && <p className="msg msg-error">{error}</p>}
        {info && <p className="msg msg-info">{info}</p>}

        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Un momento…" : isLogin ? "Entrar" : "Registrarme"}
        </button>

        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(isLogin ? "register" : "login");
            setError("");
            setInfo("");
          }}
        >
          {isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Ingresa"}
        </button>
      </form>
    </main>
  );
}