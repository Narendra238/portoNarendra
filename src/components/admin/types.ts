export type FieldType =
  | "text"
  | "textarea"
  | "lines"
  | "tags"
  | "number"
  | "boolean"
  | "select"
  | "image"
  | "url";

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: string[];
  /** Untuk field slug: isi otomatis dari field lain bila dikosongkan. */
  slugFrom?: string;
  /** Folder di Supabase Storage (untuk type "image"). */
  folder?: string;
}

export interface CrudConfig {
  table: string;
  title: string;
  singular: string;
  description?: string;
  fields: FieldConfig[];
  titleKey: string;
  subtitleKeys?: string[];
  bodyKey?: string;
  dateKey?: string;
  orderBy: string;
  ascending?: boolean;
  allowCreate?: boolean;
  allowEdit?: boolean;
  defaults?: Record<string, unknown>;
  /** Tombol cepat untuk field boolean di setiap baris (mis. sudah dibaca / disetujui). */
  quickToggle?: {
    key: string;
    onLabel: string;
    offLabel: string;
    highlightWhenOff?: boolean;
  };
  /** Menampilkan tombol "Balas" (mailto) memakai kolom email ini. */
  replyEmailKey?: string;
}
