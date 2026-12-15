import type { TTradition } from "./loader";
import { resolveClaim } from "./loader";

/** True when the tradition or any claim its room renders is still a draft (spec v11 8.4). */
export function traditionHasDraft(tradition: TTradition): boolean {
  if (tradition.status === "draft") return true;
  const ids = [...tradition.overview, ...tradition.texts, ...tradition.instruments, ...tradition.repertoire, ...tradition.lineage];
  return ids.some((id) => resolveClaim(id)?.status === "draft");
}
