import { redirect } from "next/navigation";
import { allPrograms } from "@/lib/content";

// One course for now, so go straight to it. Turn this into a list when a second program is added.
export default function CoursesPage() {
  redirect(`/courses/${allPrograms()[0].program.publicPage.slug}`);
}
