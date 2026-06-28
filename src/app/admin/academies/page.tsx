import { redirect } from "next/navigation";
export default function AdminAcademiesPage() {
  redirect("/admin/users?role=academy");
}
