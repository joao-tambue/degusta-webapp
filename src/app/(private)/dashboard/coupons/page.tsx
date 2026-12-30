import { redirect } from "next/navigation";
import { PROMOTIONS_HREF } from "@/data/side-bar-data";

export default function CouponsPage() {
  redirect(`${PROMOTIONS_HREF}?vista=cupoes`);
}
