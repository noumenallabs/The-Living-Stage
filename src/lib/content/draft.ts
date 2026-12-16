import type { TRoom } from "./loader";

/** A room is a draft until its English is checked (spec v11 2.3, 8.4). */
export function roomIsDraft(room: TRoom | undefined): boolean {
  return room?.status !== "checked";
}
