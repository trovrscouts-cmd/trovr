import { redirect } from "next/navigation";
export default function AdminPlayersPage() {
  redirect("/admin/users?role=player");
}
