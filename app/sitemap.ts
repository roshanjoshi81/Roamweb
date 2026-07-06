import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roam.com.np";

  const staticRoutes = [
    "/",
    "/login",
    "/register",
    "/verify",
    "/interests",
    "/style",
    "/dashboard",
    "/matches",
    "/leaderboard",
    "/quests",
    "/profile",
    "/discover",
    "/settings",
    "/safety",
    "/help",
    "/hangouts/upcoming",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route.startsWith("/api") ? "never" as const : "weekly" as const,
    priority: route === "/" ? 1 : route === "/login" ? 0.8 : 0.5,
  }));
}
