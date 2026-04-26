import { getRequestHeader } from "h3";

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.meta.public) {
    return;
  }
  if (import.meta.server) {
    const event = useRequestEvent();
    const url = useRequestURL();
    const c = event ? getRequestHeader(event, "cookie") : undefined;
    const { user } = await $fetch<{ user: unknown }>(
      `${url.origin}/api/auth/me`,
      {
        headers: c ? { cookie: c } : undefined,
      },
    );
    if (!user) {
      return navigateTo("/login");
    }
  } else {
    const { user } = await $fetch<{ user: unknown }>("/api/auth/me", {
      credentials: "include",
    });
    if (!user) {
      return navigateTo("/login");
    }
  }
});
