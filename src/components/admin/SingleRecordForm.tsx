"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePublic } from "@/app/admin/actions";
import FieldInput, { fromForm, isEmptyValue, toForm, type Row } from "./FieldInput";
import { btnPrimary } from "./ui";
import type { FieldConfig } from "./types";

interface SingleRecordFormProps {
  table: string;
  fields: FieldConfig[];
  /** Nilai awal bila baris belum ada di database. */
  defaults: Row;
}

/** Form untuk tabel 1 baris (id = 1), mis. profil. Disimpan dengan upsert. */
export default function SingleRecordForm({ table, fields, defaults }: SingleRecordFormProps) {
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from(table).select("*").eq("id", 1).maybeSingle();
      if (error) setError(error.message);
      setForm(toForm({ ...defaults, ...(data ?? {}) }, fields));
    })();
  }, [supabase, table, fields, defaults]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;

    const payload = fromForm(form, fields);
    for (const f of fields) {
      if (f.required && isEmptyValue(payload[f.key])) {
        setError(`Field "${f.label}" wajib diisi.`);
        return;
      }
    }

    setSaving(true);
    setError("");
    const { error } = await supabase
      .from(table)
      .upsert({ id: 1, ...payload, updated_at: new Date().toISOString() }, { onConflict: "id" });
    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    await revalidatePublic();
    setNotice("Tersimpan. Website publik sudah diperbarui.");
    setTimeout(() => setNotice(""), 3500);
  }

  if (!form) return <p className="text-sm font-mono text-neutral-600">Memuat data...</p>;

  return (
    <form onSubmit={handleSave} className="bg-white border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414]">
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.key} className={f.type === "textarea" || f.type === "image" ? "md:col-span-2" : ""}>
            <FieldInput
              field={f}
              value={form[f.key]}
              onChange={(v) => setForm((prev) => ({ ...(prev as Row), [f.key]: v }))}
            />
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t-2 border-neutral-900 bg-[#F5F5F5] flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
        {notice && <span className="text-xs font-mono font-black text-[#2CBC2C]">{notice}</span>}
        {error && <span className="text-xs font-mono font-bold text-red-700">{error}</span>}
      </div>
    </form>
  );
}
