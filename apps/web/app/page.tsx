// Root "/" is handled by middleware rewrite to /[lang]
// This file is kept as a fallback only
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/en");
}
