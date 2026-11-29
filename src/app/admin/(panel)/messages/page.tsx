import AdminCrud from "@/components/admin/AdminCrud";
import { messagesConfig } from "@/components/admin/configs";

export default function Page() {
  return <AdminCrud config={messagesConfig} />;
}
