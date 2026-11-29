import AdminCrud from "@/components/admin/AdminCrud";
import { certificatesConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={certificatesConfig} />;
}
