"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action}>
      <div className="field">
        <label htmlFor="pw">Mot de passe</label>
        <input id="pw" name="password" type="password" required autoComplete="current-password" autoFocus />
      </div>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn" disabled={pending} style={{ width: "100%" }}>{pending ? "…" : "Se connecter"}</button>
    </form>
  );
}
