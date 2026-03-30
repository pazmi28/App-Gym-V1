import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const { loginUser } = useAuth(); // ✅ función correcta
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser(email, password); // ✅ función correcta
      navigate("/dashboard");
    } catch (err) {
      setError("Error al iniciar sesión: " + err.message);
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>App de Entrenamientos</h1>
      <h3>Inicia sesión para continuar</h3>

      <form onSubmit={handleSubmit}>
        <div style={{ marginTop: "10px" }}>
          <label>Email</label>
          <br />
          <input
            type="email"
            value={email}
            placeholder="tu@email.com"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label>Contraseña</label>
          <br />
          <input
            type="password"
            value={password}
            placeholder="********"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button disabled={loading} type="submit" style={{ marginTop: "15px" }}>
          {loading ? "Iniciando..." : "Iniciar Sesión"}
        </button>
      </form>

      <p style={{ marginTop: "10px" }}>
        ¿No tienes cuenta? <a href="/register">Regístrate aquí</a>
      </p>
    </div>
  );
};

export default Login;
