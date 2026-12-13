import type { Route } from "next";

export const BASE_URL = "https://davidaragundy.com";

/**
 * RSS autodiscovery link. Next.js replaces `alternates` per page instead of
 * merging it, so every page that sets its own `alternates` spreads this in.
 */
export const RSS_ALTERNATE = {
  "application/rss+xml": `${BASE_URL}/rss`,
} as const;

export const SITE_DOMAIN = "davidaragundy.com";

export const AUTHOR_NAME = "David Aragundy";

export const AUTHOR_USERNAME = "davidaragundy";

export const AUTHOR_INITIALS = "DA";

export const AVATAR_URL = "/pfp.jpeg";

export const X_HANDLE = "@davidaragundy";

export const X_URL = "https://x.com/davidaragundy";

export const GITHUB_URL = "https://github.com/davidaragundy";

export const REPOSITORY_URL = "https://github.com/davidaragundy/davidaragundy";

export const LINKEDIN_URL = "https://www.linkedin.com/in/davidaragundy/";

export const EMAIL = "hi@aragundy.com";

export const SITE_NAME = "David Aragundy";

export const HOME_TITLE = `${AUTHOR_NAME} | Web Projects and Blog`;

export const SITE_DESCRIPTION =
  "Explore David Aragundy’s web projects, from the WiDS Guayaquil conference site to Twittesia, and read his thoughts on AI and software development.";

export const BLOG_TITLE = "Blog";

export const BLOG_DESCRIPTION =
  "David Aragundy’s notes on writing software, working with AI and the parts of the job that still need a human.";

export const PROJECTS_TITLE = "Projects";

export const PROJECTS_DESCRIPTION =
  "Web projects by David Aragundy, including WiDS Guayaquil, TAWS and Twittesia. Try the live sites or explore the source code.";

export const SITE_LOCALE = "en_US";

export const navItems: { href: Route; name: string }[] = [
  { href: "/", name: "Home" },
  { href: "/blog", name: "Blog" },
  { href: "/projects", name: "Projects" },
];
