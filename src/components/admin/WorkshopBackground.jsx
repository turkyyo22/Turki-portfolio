"use client";

import { Network, networkOptions } from "@/components/NetworkBackground";

// The site's own network, in the workshop's yellow (--tape in globals.css).
const NETWORK = networkOptions("#F2C94C", 1.8);

/** Behind every admin page: grey under a plum light, and the public site's network of dots. */
export default function WorkshopBackground() {
  return (
    <>
      <div aria-hidden="true" className="workshop-light pointer-events-none fixed inset-0" />
      <Network options={NETWORK} />
    </>
  );
}
