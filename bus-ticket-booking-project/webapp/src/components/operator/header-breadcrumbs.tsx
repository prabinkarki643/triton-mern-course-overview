// src/components/operator/header-breadcrumbs.tsx
"use client";

// Breadcrumbs derived from the URL, so no page has to declare its own trail.
import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

// A raw Mongo id in a breadcrumb is noise. The last four characters are
// enough to tell two rows apart.
function friendlyName(segment: string): string {
  if (OBJECT_ID.test(segment)) return `#${segment.slice(-4)}`;
  return decodeURIComponent(segment)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function HeaderBreadcrumbs() {
  const pathname = usePathname();

  // Everything here lives under /operator, so that prefix is implied by the
  // "Operator" root crumb rather than repeated.
  const relative = pathname.startsWith("/operator")
    ? pathname.slice("/operator".length)
    : pathname;

  const segments = relative.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => ({
    label: friendlyName(segment),
    href: `/operator/${segments.slice(0, index + 1).join("/")}`,
  }));

  // On the dashboard itself, "Operator / Dashboard" would be two crumbs for
  // one page.
  const items =
    segments[0] === "dashboard"
      ? [{ label: "Operator", href: "/operator/dashboard" }]
      : [{ label: "Operator", href: "/operator/dashboard" }, ...crumbs];

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            // The separator is a SIBLING of the item, not a child of it.
            // BreadcrumbItem and BreadcrumbSeparator are both <li>, and an
            // <li> inside an <li> is invalid HTML -- React reports it as a
            // hydration error, because the browser silently repairs the
            // markup into a shape that no longer matches what React built.
            <Fragment key={`${item.label}-${index}`}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="max-w-[160px] truncate">
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={
                      <Link
                        href={item.href}
                        className="max-w-[140px] truncate"
                      />
                    }
                  >
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
