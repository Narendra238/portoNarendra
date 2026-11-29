"use client";

import ImageUpload from "./ImageUpload";
import { inputCls } from "./ui";
import type { FieldConfig } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Data dari database -> nilai form (array jadi teks, dst). */
export function toForm(row: Row, fields: FieldConfig[]): Row {
  const form: Row = {};
  for (const f of fields) {
    const v = row[f.key];
    if (f.type === "lines") form[f.key] = Array.isArray(v) ? v.join("\n") : "";
    else if (f.type === "tags") form[f.key] = Array.isArray(v) ? v.join(", ") : "";
    else if (f.type === "boolean") form[f.key] = Boolean(v);
    else if (f.type === "number") form[f.key] = v === null || v === undefined ? "" : String(v);
    else form[f.key] = v ?? "";
  }
  return form;
}

/** Nilai form -> payload untuk database. */
export function fromForm(form: Row, fields: FieldConfig[]): Row {
  const payload: Row = {};
  for (const f of fields) {
    const v = form[f.key];
    if (f.type === "lines") {
      payload[f.key] = String(v ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    } else if (f.type === "tags") {
      payload[f.key] = String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    } else if (f.type === "boolean") {
      payload[f.key] = Boolean(v);
    } else if (f.type === "number") {
      payload[f.key] = v === "" || v === null || v === undefined ? null : Number(v);
    } else if (f.type === "url" || f.type === "image") {
      const s = String(v ?? "").trim();
      payload[f.key] = s === "" ? null : s;
    } else {
      payload[f.key] = String(v ?? "").trim();
    }
  }
  return payload;
}

export function isEmptyValue(v: unknown) {
  return v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
}

interface FieldInputProps {
  field: FieldConfig;
  value: unknown;
  onChange: (value: unknown) => void;
}

export default function FieldInput({ field, value, onChange }: FieldInputProps) {
  const label = (
    <span className="text-xs font-mono font-bold uppercase">
      {field.label}
      {field.required && <span className="text-red-600"> *</span>}
    </span>
  );
  const help = field.help && <p className="mt-1 text-[11px] text-neutral-500">{field.help}</p>;

  if (field.type === "boolean") {
    return (
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="w-4 h-4 accent-[#2CBC2C]"
        />
        {label}
      </label>
    );
  }

  return (
    <div>
      <label className="block">
        {label}
        <div className="mt-1">
          {field.type === "textarea" || field.type === "lines" ? (
            <textarea
              rows={field.type === "lines" ? 5 : 4}
              value={String(value ?? "")}
              onChange={(e) => onChange(e.target.value)}
              placeholder={field.placeholder}
              className={inputCls}
            />
          ) : field.type === "select" ? (
            <select value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls}>
              {!field.required && <option value="">—</option>}
              {field.options?.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : field.type === "image" ? null : (
            <input
              type={field.type === "number" ? "number" : "text"}
              step={field.type === "number" ? "any" : undefined}
              value={String(value ?? "")}
              onChange={(e) => onChange(e.target.value)}
              placeholder={field.placeholder}
              className={inputCls}
            />
          )}
        </div>
      </label>
      {field.type === "image" && (
        <div className="mt-1">
          <ImageUpload value={String(value ?? "")} onChange={onChange} folder={field.folder} />
        </div>
      )}
      {help}
    </div>
  );
}
