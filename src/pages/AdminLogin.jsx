// src/pages/AdminLogin.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

const ADMIN_UID = "821f80cd-dbbf-41c6-8cf1-91f62d82a959"; // tu uid

export default function AdminLogin() {
  const nav = useNavigate();

  const [email, setEmail] = useState("entrenamiento@palcallcenter.com");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya está logueado, redirige
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (data?.user?.id === ADMIN_UID) {
        nav("/", { replace: true });
      }
    })();
  }, [nav]);

  const login = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      console.log("signInWithPassword =>", { data, error });

      if (error) {
        setErr(error.message);
        return;
      }

      // Verifica que sea el admin
      const userId = data?.user?.id;
      if (userId !== ADMIN_UID) {
        setErr("Este usuario no es admin.");
        await supabase.auth.signOut();
        return;
      }

      // ✅ Éxito: manda al Home (o cambia a /admin/posts si luego lo creas)
      nav("/", { replace: true });
    } catch (e2) {
      console.error(e2);
      setErr(e2?.message || "Error iniciando sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-max py-12">
      <div className="max-w-md mx-auto card p-6 md:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Admin Login
        </h1>
        <p className="mt-2 text-slate-600">
          Solo el admin puede entrar y borrar posts.
        </p>

        <form onSubmit={login} className="mt-6 space-y-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Email</div>
            <input
              className="input w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Password</div>
            <input
              type="password"
              className="input w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {err ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">
              {err}
            </div>
          ) : null}

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
