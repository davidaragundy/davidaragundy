import type { ComponentProps } from "react";
import type { Route } from "next";
import Link from "next/link";

/** Renders MDX links: internal paths use `<Link>`, external ones a new tab. */
export const CustomLink = ({
  href = "",
  children,
  ...props
}: ComponentProps<"a">) => {
  if (href.startsWith("/"))
    return (
      <Link href={href as Route} {...props}>
        {children}
      </Link>
    );

  if (href.startsWith("#"))
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
};
