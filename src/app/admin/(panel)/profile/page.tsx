import SingleRecordForm from "@/components/admin/SingleRecordForm";
import { PROFILE_FIELDS } from "@/components/admin/configs";
import { PROFILE_DATA } from "@/data/portfolio";

const p = PROFILE_DATA;

// Nilai awal bila tabel profile belum terisi (format kolom database).
const DEFAULTS = {
  name: p.name,
  short_name: p.shortName,
  title: p.title,
  location: p.location,
  coordinates: p.coordinates,
  map_lat: p.mapLat,
  map_lng: p.mapLng,
  phone: p.phone,
  email: p.email,
  university: p.university,
  degree: p.degree,
  period: p.period,
  gpa: p.gpa,
  nim: p.nim,
  summary: p.summary,
  summary_en: p.summaryEn,
  academic_focus: p.academicFocus,
  thesis: p.thesis,
  msib_report: p.msibReport,
  current_role_label: p.currentRoleLabel,
  current_role_title: p.currentRoleTitle,
  current_role_desc: p.currentRoleDesc,
  skl_url: p.sklUrl,
  photo_url: "",
};

export default function AdminProfilePage() {
  return (
    <div>
      <h1 className="text-2xl font-black uppercase tracking-tight">Profil</h1>
      <p className="text-xs text-neutral-600 mt-1 mb-4 max-w-xl">
        Teks hero, pendidikan, peran saat ini, kontak, dan lokasi peta.
      </p>
      <SingleRecordForm table="profile" fields={PROFILE_FIELDS} defaults={DEFAULTS} />
    </div>
  );
}
