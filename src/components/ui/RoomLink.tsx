import type { ComponentPropsWithoutRef } from "react";

export type RoomLinkProps = ComponentPropsWithoutRef<"a"> & {
  href: string;
};

/**
 * Native anchor for cross-room navigation so browser cross-document
 * `@view-transition` runs alongside Speculation Rules prerendering.
 */
export function RoomLink({ href, ...props }: RoomLinkProps) {
  return <a href={href} {...props} />;
}
