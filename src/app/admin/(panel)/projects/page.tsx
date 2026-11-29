import AdminCrud from "@/components/admin/AdminCrud";
import { projectsConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={projectsConfig} />;
}
