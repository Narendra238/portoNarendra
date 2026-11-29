"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Mail, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/admin/actions";
import FieldInput, { fromForm, isEmptyValue, slugify, toForm, type Row } from "./FieldInput";
import { btnDanger, btnGhost, btnPrimary, card } from "./ui";
import type { CrudConfig } from "./types";

function formatDate(value: unknown) {
  if (!value) return "";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

export default function AdminCrud({ config }: { config: CrudConfig }) {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Row>({});
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const allowCreate = config.allowCreate ?? true;
  const allowEdit = config.allowEdit ?? true;
  const hasSortOrder = config.fields.some((f) => f.key === "sort_order");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .order(config.orderBy, { ascending: config.ascending ?? true });
    if (error) setError(error.message);
    else {
      setRows(data ?? []);
      setError("");
    }
    setLoading(false);
  }, [supabase, config.table, config.orderBy, config.ascending]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  function openNew() {
    const nextOrder = hasSortOrder
      ? rows.reduce((max, r) => Math.max(max, Number(r.sort_order) || 0), 0) + 1
      : undefined;
    setForm(toForm({ ...config.defaults, ...(nextOrder ? { sort_order: nextOrder } : {}) }, config.fields));
    setEditing("new");
    setError("");
  }

  function openEdit(row: Row) {
    setForm(toForm(row, config.fields));
    setEditing(row);
    setError("");
  }

  async function afterWrite(message: string) {
    await revalidatePublic();
    setNotice(message);
    await load();
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const payload = fromForm(form, config.fields);

    for (const f of config.fields) {
      if (f.slugFrom && isEmptyValue(payload[f.key])) {
        payload[f.key] = slugify(String(form[f.slugFrom] ?? ""));
      }
      if (f.required && isEmptyValue(payload[f.key])) {
        setError(`Field "${f.label}" wajib diisi.`);
        return;
      }
    }

    setSaving(true);
    setError("");
    const result =
      editing === "new"
        ? await supabase.from(config.table).insert(payload)
        : await supabase.from(config.table).update(payload).eq("id", (editing as Row).id);
    setSaving(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setEditing(null);
    await afterWrite("Tersimpan.");
  }

  async function handleDelete(row: Row) {
    if (!window.confirm(`Hapus "${row[config.titleKey]}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    const { error } = await supabase.from(config.table).delete().eq("id", row.id);
    if (error) {
      setError(error.message);
      return;
    }
    await afterWrite("Terhapus.");
  }

  async function handleToggle(row: Row) {
    if (!config.quickToggle) return;
    const key = config.quickToggle.key;
    const { error } = await supabase.from(config.table).update({ [key]: !row[key] }).eq("id", row.id);
    if (error) {
      setError(error.message);
      return;
    }
    await afterWrite("Diperbarui.");
  }

  const filtered = rows.filter((r) => {
    if (!query.trim()) return true;
    const keys = [config.titleKey, ...(config.subtitleKeys ?? []), ...(config.bodyKey ? [config.bodyKey] : [])];
    return keys.some((k) => String(r[k] ?? "").toLowerCase().includes(query.toLowerCase()));
  });

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">{config.title}</h1>
          {config.description && <p className="text-xs text-neutral-600 mt-1 max-w-xl">{config.description}</p>}
        </div>
        {allowCreate && (
          <button type="button" onClick={openNew} className={`${btnPrimary} inline-flex items-center gap-1.5`}>
            <Plus className="w-4 h-4" /> Tambah {config.singular}
          </button>
        )}
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari..."
          className="w-full pl-9 pr-3 py-2 bg-white border-2 border-neutral-900 text-sm focus:outline-none focus:border-[#2CBC2C]"
        />
      </div>

      {notice && (
        <div className="mb-3 p-2.5 border-2 border-neutral-900 bg-[#00D800] text-xs font-mono font-black">{notice}</div>
      )}
      {error && !editing && (
        <div className="mb-3 p-2.5 border-2 border-neutral-900 bg-red-100 text-xs font-mono font-bold">{error}</div>
      )}

      {loading ? (
        <p className="text-sm font-mono text-neutral-600">Memuat data...</p>
      ) : filtered.length === 0 ? (
        <div className={`${card} p-6 text-sm text-neutral-600`}>Belum ada data.</div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((row) => {
            const toggle = config.quickToggle;
            const toggleOn = toggle ? Boolean(row[toggle.key]) : false;
            const highlight = toggle?.highlightWhenOff && !toggleOn;
            const sub = (config.subtitleKeys ?? []).map((k) => row[k]).filter(Boolean).join(" • ");

            return (
              <li
                key={row.id}
                className={`${card} p-4 ${highlight ? "border-[#2CBC2C] shadow-[4px_4px_0px_0px_#2CBC2C]" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black text-sm sm:text-base break-words">{String(row[config.titleKey] ?? "—")}</h3>
                    {(sub || config.dateKey) && (
                      <p className="text-xs font-mono text-neutral-600 mt-0.5 break-words">
                        {[sub, config.dateKey ? formatDate(row[config.dateKey]) : ""].filter(Boolean).join(" • ")}
                      </p>
                    )}
                    {config.bodyKey && row[config.bodyKey] && (
                      <p className="mt-2 text-sm text-neutral-800 whitespace-pre-wrap break-words text-justify">
                        {String(row[config.bodyKey])}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {toggle && (
                      <button
                        type="button"
                        onClick={() => handleToggle(row)}
                        className={`${btnGhost} inline-flex items-center gap-1 ${toggleOn ? "bg-[#00D800]/30" : ""}`}
                      >
                        {toggleOn && <Check className="w-3.5 h-3.5" />}
                        {toggleOn ? toggle.onLabel : toggle.offLabel}
                      </button>
                    )}
                    {config.replyEmailKey && row[config.replyEmailKey] && (
                      <a
                        href={`mailto:${row[config.replyEmailKey]}?subject=${encodeURIComponent(`Re: ${row.subject ?? "Pesan dari website"}`)}`}
                        className={`${btnGhost} inline-flex items-center gap-1`}
                      >
                        <Mail className="w-3.5 h-3.5" /> Balas
                      </a>
                    )}
                    {allowEdit && (
                      <button type="button" onClick={() => openEdit(row)} className={`${btnGhost} inline-flex items-center gap-1`}>
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    <button type="button" onClick={() => handleDelete(row)} className={`${btnDanger} inline-flex items-center gap-1`}>
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto p-4 flex items-start justify-center">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl my-6 bg-[#F5F5F5] border-2 border-neutral-900 shadow-[8px_8px_0px_0px_#141414]"
          >
            <div className="px-5 py-3 border-b-2 border-neutral-900 flex items-center justify-between bg-white">
              <h2 className="font-black uppercase">
                {editing === "new" ? `Tambah ${config.singular}` : `Edit ${config.singular}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Tutup" className="p-1 hover:bg-neutral-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {config.fields.map((f) => (
                <FieldInput
                  key={f.key}
                  field={f}
                  value={form[f.key]}
                  onChange={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))}
                />
              ))}
              {error && (
                <div className="p-2.5 border-2 border-neutral-900 bg-red-100 text-xs font-mono font-bold">{error}</div>
              )}
            </div>

            <div className="px-5 py-3 border-t-2 border-neutral-900 flex justify-end gap-2 bg-white">
              <button type="button" onClick={() => setEditing(null)} className={btnGhost}>
                Batal
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
