import AdminCrud from "@/components/admin/AdminCrud";
import { guestbookConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={guestbookConfig} />;
}
