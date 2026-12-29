import { redirect } from "next/navigation";
// Keep previously shared bookmarks working.
export default function LegacyEntry() {
  redirect("/");
}
