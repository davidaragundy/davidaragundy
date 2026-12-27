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

export const AVATAR_URL = "/pfp.jpeg";

export const X_HANDLE = "@davidaragundy";

export const X_URL = "https://x.com/davidaragundy";

export const GITHUB_URL = "https://github.com/davidaragundy";

export const REPOSITORY_URL = "https://github.com/davidaragundy/davidaragundy";

export const LINKEDIN_URL = "https://www.linkedin.com/in/davidaragundy/";

export const EMAIL = "hi@aragundy.com";

export const SITE_NAME = "David Aragundy";

/**
 * `*_HEADING` is the big line at the top of the page and on its share image.
 * `*_TAGLINE` is copy for people: page intros and share images.
 * `*_DESCRIPTION` is for search results, so it says plainly who and what the
 * page is about. Google ignores descriptions that don't.
 */
export const SITE_TAGLINE =
  "I like to think I know how to build stuff, and occasionally it actually works.";

export const SITE_DESCRIPTION =
  "The personal site of David Aragundy (@davidaragundy). I build websites and apps, and write about AI and software.";

export const BLOG_TITLE = "Blog";

export const BLOG_HEADING = "the notes, or the nonsense";

export const BLOG_TAGLINE = "Things I wrote down before I forgot them.";

export const BLOG_DESCRIPTION =
  "David Aragundy's blog. Posts about AI, software and careers, written down before I forgot them.";

export const PROJECTS_TITLE = "Projects";

export const PROJECTS_HEADING = "the proof, or the wreckage";

export const PROJECTS_TAGLINE =
  "Things I've built, and a few I'm still building.";

export const ABOUT_TITLE = "About";

export const ABOUT_HEADING = "the goat, or the liability";

export const ABOUT_TAGLINE = "An unbiased review of me, by me.";

export const ABOUT_DESCRIPTION =
  "About David Aragundy. I build websites and apps, break them, and fix them before anyone notices. Allegedly the goat.";

export const SITE_LOCALE = "en_US";

export const navItems: { href: Route; name: string }[] = [
  { href: "/", name: "Home" },
  { href: "/blog", name: "Blog" },
  { href: "/projects", name: "Projects" },
  { href: "/about", name: "About" },
];
