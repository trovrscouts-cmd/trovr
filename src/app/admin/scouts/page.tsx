import { redirect } from "next/navigation";
export default function AdminScoutsPage() {
  redirect("/admin/users?role=scout");
}
