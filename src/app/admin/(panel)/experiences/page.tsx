import AdminCrud from "@/components/admin/AdminCrud";
import { experiencesConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={experiencesConfig} />;
}
