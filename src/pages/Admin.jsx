// src/pages/Admin.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAIL = "juan.sosa1405@gmail.com";

function Badge({ children, tone = "slate" }) {
  const map = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    red: "bg-red-50 text-red-700 border-red-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    blue: "bg-sky-50 text-sky-700 border-sky-200",
  };
  const cls = map[tone] || map.slate;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${cls}`}>
      {children}
    </span>
  );
}

function fmtDate(dt) {
  if (!dt) return "";
  try {
    return new Date(dt).toLocaleString();
  } catch {
    return String(dt);
  }
}

export default function Admin() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [tab, setTab] = useState("reports"); // reports | posts
  const [q, setQ] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [reports, setReports] = useState([]);
  const [posts, setPosts] = useState([]);

  // ---------- auth gate ----------
  useEffect(() => {
    (async () => {
      setChecking(true);
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;
        const email = (data?.user?.email || "").toLowerCase();
        setIsAdmin(email === ADMIN_EMAIL.toLowerCase());
      } catch {
        setIsAdmin(false);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  // ---------- loaders ----------
  const loadReports = async () => {
    setErr("");
    setLoading(true);
    try {
      // Trae report + datos del posting relacionado
      const { data, error } = await supabase
        .from("reports")
        .select(
          `
          id,
          posting_id,
          reason,
          details,
          reporter_phone,
          created_at,
          posting:postings (
            id,
            title,
            company,
            referrer_name,
            referrer_whatsapp,
            is_active,
            created_at
          )
        `
        )
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;
      setReports(data || []);
    } catch (e) {
      setErr(e?.message || "No se pudieron cargar los reports.");
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async () => {
    setErr("");
    setLoading(true);
    try {
      // Admin ve todo (activos e inactivos)
      const { data, error } = await supabase
        .from("postings")
        .select(
          "id,title,company,referrer_name,referrer_whatsapp,is_active,created_at,salary_hourly,location,position_type,english_level"
        )
        .order("created_at", { ascending: false })
        .limit(300);

      if (error) throw error;
      setPosts(data || []);
    } catch (e) {
      setErr(e?.message || "No se pudieron cargar los posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === "reports") loadReports();
    if (tab === "posts") loadPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, tab]);

  // ---------- actions ----------
  const setActive = async (postId, nextActive) => {
    setErr("");
    try {
      const { error } = await supabase
        .from("postings")
        .update({ is_active: nextActive })
        .eq("id", postId);

      if (error) throw error;

      // update local state
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, is_active: nextActive } : p))
      );
      setReports((prev) =>
        prev.map((r) =>
          r?.posting?.id === postId
            ? { ...r, posting: { ...r.posting, is_active: nextActive } }
            : r
        )
      );
    } catch (e) {
      setErr(e?.message || "No se pudo cambiar el estado.");
    }
  };

  const deletePost = async (postId) => {
    const ok = confirm("⚠️ Esto borra el post PERMANENTEMENTE. ¿Seguro?");
    if (!ok) return;

    setErr("");
    try {
      const { error } = await supabase.from("postings").delete().eq("id", postId);
      if (error) throw error;

      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setReports((prev) => prev.filter((r) => r?.posting?.id !== postId));
    } catch (e) {
      setErr(e?.message || "No se pudo borrar.");
    }
  };

  // ---------- filtered lists ----------
  const qNorm = (q || "").trim().toLowerCase();

  const filteredReports = useMemo(() => {
    if (!qNorm) return reports;
    return (reports || []).filter((r) => {
      const p = r.posting || {};
      const blob = [
        r.reason,
        r.details,
        r.reporter_phone,
        p.title,
        p.company,
        p.referrer_name,
        p.referrer_whatsapp,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(qNorm);
    });
  }, [reports, qNorm]);

  const filteredPosts = useMemo(() => {
    if (!qNorm) return posts;
    return (posts || []).filter((p) => {
      const blob = [p.title, p.company, p.referrer_name, p.referrer_whatsapp]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(qNorm);
    });
  }, [posts, qNorm]);

  // ---------- UI ----------
  if (checking) {
    return (
      <div className="container-max py-12">
        <div className="card p-6 text-slate-600">Verificando acceso…</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container-max py-12">
        <div className="card p-6">
          <div className="text-2xl font-extrabold text-slate-900">Admin</div>
          <p className="mt-2 text-slate-600">
            No tienes acceso a esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-max py-10 md:py-12">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">
              Admin Panel
            </div>
            <div className="mt-1 text-slate-600">
              Gestiona reportes y desactiva posts sin borrarlos.
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className={`btn ${tab === "reports" ? "btn-primary" : "btn-outline"}`}
              onClick={() => setTab("reports")}
            >
              Reports
            </button>
            <button
              className={`btn ${tab === "posts" ? "btn-primary" : "btn-outline"}`}
              onClick={() => setTab("posts")}
            >
              Posts
            </button>
          </div>
        </div>

        {/* Search + refresh */}
        <div className="card p-4 md:p-5">
          <div className="flex items-center gap-3 flex-wrap">
            <input
              className="input flex-1 min-w-[240px]"
              placeholder="Buscar: título, empresa, whatsapp, motivo, etc…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
              inputMode="search"
            />

            <button
              className="btn btn-outline"
              onClick={() => (tab === "reports" ? loadReports() : loadPosts())}
              disabled={loading}
            >
              {loading ? "Cargando…" : "Actualizar"}
            </button>
          </div>

          {err ? (
            <div className="mt-3 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {err}
            </div>
          ) : null}
        </div>

        {/* Content */}
        {tab === "reports" ? (
          <div className="grid gap-4">
            {filteredReports.length === 0 ? (
              <div className="card p-6 text-slate-600">No hay reports.</div>
            ) : (
              filteredReports.map((r) => {
                const p = r.posting || null;
                return (
                  <div key={r.id} className="card p-5 md:p-6">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Badge tone="amber">REPORT</Badge>
                        <Badge tone="slate">{r.reason}</Badge>
                        {p ? (
                          p.is_active ? (
                            <Badge tone="green">ACTIVE</Badge>
                          ) : (
                            <Badge tone="red">INACTIVE</Badge>
                          )
                        ) : (
                          <Badge tone="red">POST NOT FOUND</Badge>
                        )}
                      </div>

                      <div className="text-sm text-slate-500">{fmtDate(r.created_at)}</div>
                    </div>

                    <div className="mt-3">
                      <div className="text-lg font-extrabold text-slate-900">
                        {p?.title || "Post eliminado"}
                        {p?.company ? ` — ${p.company}` : ""}
                      </div>

                      <div className="mt-1 text-sm text-slate-600">
                        Referrer: {p?.referrer_name || "—"}
                        {p?.referrer_whatsapp ? ` • ${p.referrer_whatsapp}` : ""}
                      </div>
                    </div>

                    {r.details ? (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700 whitespace-pre-line">
                        {r.details}
                      </div>
                    ) : null}

                    <div className="mt-3 text-sm text-slate-600">
                      Reporter phone:{" "}
                      <span className="font-semibold text-slate-800">
                        {r.reporter_phone || "—"}
                      </span>
                    </div>

                    {p ? (
                      <div className="mt-4 flex items-center gap-2 flex-wrap">
                        <button
                          className="btn btn-outline"
                          onClick={() => setActive(p.id, !p.is_active)}
                        >
                          {p.is_active ? "Desactivar" : "Activar"}
                        </button>

                        <button
                          className="btn btn-dark"
                          onClick={() => deletePost(p.id)}
                        >
                          Borrar (danger)
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredPosts.length === 0 ? (
              <div className="card p-6 text-slate-600">No hay posts.</div>
            ) : (
              filteredPosts.map((p) => (
                <div key={p.id} className="card p-5 md:p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      {p.is_active ? (
                        <Badge tone="green">ACTIVE</Badge>
                      ) : (
                        <Badge tone="red">INACTIVE</Badge>
                      )}
                      <Badge tone="blue">{p.position_type || "—"}</Badge>
                      <Badge tone="slate">{p.location || "—"}</Badge>
                      <Badge tone="slate">{p.english_level || "—"}</Badge>
                    </div>
                    <div className="text-sm text-slate-500">{fmtDate(p.created_at)}</div>
                  </div>

                  <div className="mt-3">
                    <div className="text-lg font-extrabold text-slate-900">
                      {p.title}
                      {p.company ? ` — ${p.company}` : ""}
                    </div>

                    <div className="mt-1 text-sm text-slate-600">
                      Referrer: {p.referrer_name || "—"}
                      {p.referrer_whatsapp ? ` • ${p.referrer_whatsapp}` : ""}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 flex-wrap">
                    <button
                      className="btn btn-outline"
                      onClick={() => setActive(p.id, !p.is_active)}
                    >
                      {p.is_active ? "Desactivar" : "Activar"}
                    </button>

                    <button
                      className="btn btn-dark"
                      onClick={() => deletePost(p.id)}
                    >
                      Borrar (danger)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
