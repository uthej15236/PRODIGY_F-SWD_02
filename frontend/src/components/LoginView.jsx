import { useState } from "react";

function LoginView({ onLogin, loading, errorMessage }) {
  const [email, setEmail] = useState("admin@ems.com");
  const [password, setPassword] = useState("Admin@123");

  async function handleSubmit(event) {
    event.preventDefault();
    await onLogin({ email, password });
  }

  return (
    <div className="login-shell">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />

      <section className="login-card fade-in">
        <p className="eyebrow">Internship Task 02</p>
        <h1>Employee Management System</h1>
        <p className="subtitle">
          Secure admin access with employee CRUD, validation, and protected APIs.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Admin Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="hint">
          Default credentials are pre-filled from seeded backend admin.
        </p>
      </section>
    </div>
  );
}

export default LoginView;
