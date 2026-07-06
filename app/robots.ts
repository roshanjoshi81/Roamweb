import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roam.com.np";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register"],
        disallow: [
          "/api/",
          "/dashboard/",
          "/matches/",
          "/quests/",
          "/profile/",
          "/settings/",
          "/safety/",
          "/help/",
          "/discover/",
          "/leaderboard/",
          "/hangouts/",
          "/interests/",
          "/style/",
          "/verify/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
