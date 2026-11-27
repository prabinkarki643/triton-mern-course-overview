// src/lib/popular-routes.ts
// Bundled photographs, used when the real data has none.
//
// Routes themselves come from the API now -- an operator uploads a photo
// with the route and it appears on the home page. These exist for the two
// cases that leaves open: a route whose operator has not uploaded anything,
// and a brand new database with no routes at all.
//
// Keyed by DESTINATION, because that is what a traveller is looking at a
// picture of.
export interface FallbackRoute {
  from: string;
  to: string;
  image: string;
  hours: number;
}

const IMAGE_BY_DESTINATION: Record<string, string> = {
  pokhara: "/images/route-pokhara.jpg",
  kathmandu: "/images/route-kathmandu.jpg",
  chitwan: "/images/route-chitwan.jpg",
};

// A coach on a mountain road -- true of any journey in Nepal, so it is a
// safe default for a destination we have no picture of.
const GENERIC_IMAGE = "/images/bus-placeholder.jpg";

export function fallbackImageFor(destination: string): string {
  return IMAGE_BY_DESTINATION[destination.trim().toLowerCase()] ?? GENERIC_IMAGE;
}

// Shown only when the routes table is empty or unreachable.
export const FALLBACK_ROUTES: FallbackRoute[] = [
  {
    from: "Kathmandu",
    to: "Pokhara",
    image: IMAGE_BY_DESTINATION.pokhara,
    hours: 7,
  },
  {
    from: "Pokhara",
    to: "Kathmandu",
    image: IMAGE_BY_DESTINATION.kathmandu,
    hours: 7,
  },
  {
    from: "Kathmandu",
    to: "Chitwan",
    image: IMAGE_BY_DESTINATION.chitwan,
    hours: 6,
  },
];
