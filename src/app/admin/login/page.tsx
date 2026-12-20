import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      <div className="card" style={{ width: "min(400px, 100%)" }}>
        <h1 style={{ fontSize: "2rem" }}>Espace Katerina</h1>
        <LoginForm />
      </div>
    </div>
  );
}
