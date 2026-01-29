import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function AdminPosts() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setErr("");
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    setUser(authData?.user || null);

    const { data, error } = await supabase
      .from("postings") // admin puede leer table igual; o usa public_postings si quieres
      .select("id,title,company,created_at,referrer_name,referrer_whatsapp,is_active")
      .order("created_at", { ascending: false });

    if (error) setErr(error.message);
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm("Borrar este post?")) return;
    const { error } = await supabase.from("postings").delete().eq("id", id);
    if (error) return alert(error.message);
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/admin";
  };

  return (
    <div className="container-max py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Admin • Posts
        </h1>
        <button className="btn btn-outline" onClick={logout}>Salir</button>
      </div>

      <p className="mt-2 text-slate-600">
        Los 3 posts más recientes creados por el admin salen destacados automáticamente.
      </p>

      {err ? (
        <div className="mt-6 card p-4 border-red-200 bg-red-50 text-red-700">{err}</div>
      ) : null}

      <div className="mt-8 grid gap-4">
        {loading ? (
          <div className="card p-6 text-slate-600">Cargando…</div>
        ) : items.length === 0 ? (
          <div className="card p-6 text-slate-600">No hay posts.</div>
        ) : (
          items.map((p) => (
            <div key={p.id} className="card p-5 flex items-center justify-between gap-4">
              <div>
                <div className="font-extrabold text-slate-900">{p.title}</div>
                <div className="text-sm text-slate-600">
                  {p.company || "—"} • {new Date(p.created_at).toLocaleString()}
                </div>
              </div>
              <button className="btn btn-dark" onClick={() => del(p.id)}>
                Borrar
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
