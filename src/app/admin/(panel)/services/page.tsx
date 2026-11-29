import AdminCrud from "@/components/admin/AdminCrud";
import { servicesConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={servicesConfig} />;
}
