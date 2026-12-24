import { createFileRoute, redirect } from "@tanstack/react-router";
import { blogPath } from "@/lib/blog";

export const Route = createFileRoute("/blog")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: blogPath("RU") + location.searchStr,
      statusCode: 301,
      replace: true,
    });
  },
});
