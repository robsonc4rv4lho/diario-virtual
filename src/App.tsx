import React, { useEffect, useState } from "react";
import superjson from "superjson";
import ArchivePage from "./ArchivePage";
import { clearEntrelinhasAuth, storeEntrelinhasAuth } from "./apiBridge";

type User = { id: number; email: string; displayName: string; role: string };
type Tokens = { access_token: string; refresh_token: string; expires_at?: number };

async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/_api/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : superjson.stringify(body),
  });
  const result = superjson.parse<any>(await response.text());
  if (!response.ok) throw new Error(result?.message || result?.error || "Não foi possível concluir a operação.");
  return result as T;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ user: User }>("auth/session").then(result => setUser(result.user)).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const result = await api<{ user: User } & Tokens>("auth/login_with_password", { email, password });
      storeEntrelinhasAuth(result);
      setUser(result.user);
      setPassword("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível entrar.");
    } finally { setBusy(false); }
  }

  async function requestReset(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      await api("auth/request_password_reset", { email });
      setMessage("Se houver uma conta vinculada a esse e-mail, você receberá as instruções de recuperação.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível solicitar a recuperação.");
    } finally { setBusy(false); }
  }

  async function logout() {
    try { await api("auth/logout", {}); } catch { /* local session is cleared either way */ }
    clearEntrelinhasAuth();
    setUser(null);
  }

  if (checking) return <main className="authPage"><section className="authPanel"><span className="authKicker">ARQUIVO PESSOAL</span><h1>Preparando suas lembranças…</h1></section></main>;

  if (!user) return <main className="authPage"><section className="authPanel">
    <span className="authKicker">HISTÓRIAS, PASSOS E RECOMEÇOS</span>
    <h1>Um lugar para<br/><em>voltar a si.</em></h1>
    <p>Este arquivo guarda histórias pessoais. Entre na sua conta para continuar de onde parou.</p>
    <form onSubmit={resetMode ? requestReset : login}>
      <label htmlFor="archive-email">E-mail</label>
      <input id="archive-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} />
      {!resetMode && <><label htmlFor="archive-password">Senha</label><input id="archive-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></>}
      {message && <p className="authError" role="status">{message}</p>}
      <button className="authSubmit" disabled={busy}>{busy ? "Aguarde…" : resetMode ? "Enviar instruções" : "Entrar"}</button>
    </form>
    <button className="authLink" onClick={()=>{setResetMode(!resetMode);setMessage("");}}>{resetMode ? "Voltar ao login" : "Esqueceu a senha?"}</button>
    <p>Acesso reservado à conta proprietária deste arquivo.</p>
  </section></main>;

  if (user.role !== "admin") return <main className="authPage"><section className="authPanel"><span className="authKicker">ACESSO RESTRITO</span><h1>Este arquivo é pessoal.</h1><p>Esta conta não tem autorização para abrir o Arquivo Vivo.</p><button onClick={logout}>Sair</button></section></main>;

  return <><div className="authTop"><button onClick={logout}>Sair da conta</button></div><ArchivePage /></>;
}
