import AdminCrud from "@/components/admin/AdminCrud";
import { socialsConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={socialsConfig} />;
}
