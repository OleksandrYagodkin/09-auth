import { NextRequest, NextResponse } from "next/server";
import { parseSetCookie } from "cookie";

import { checkSession } from "./lib/api/serverApi";

const privateRoutes = ["/notes", "/profile"];
const publicRoutes = ["/sign-in", "/sign-up"];

type ParsedCookieData = ReturnType<typeof parseSetCookie>;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateRoute = privateRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  const isPublicRoute = publicRoutes.some((route) => pathname === route);

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  let isAuthenticated = Boolean(accessToken);

  const refreshedCookies: ParsedCookieData[] = [];

  if (!accessToken && refreshToken) {
    try {
      const sessionResponse = await checkSession();

      const setCookie = sessionResponse.headers["set-cookie"];

      if (setCookie) {
        const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];

        for (const cookieString of cookieArray) {
          const parsed = parseSetCookie(cookieString);

          if (parsed.value) {
            refreshedCookies.push(parsed);
          }
        }

        isAuthenticated = refreshedCookies.length > 0;
      }
    } catch {
      isAuthenticated = false;
    }
  }

  let response: NextResponse;

  if (isPrivateRoute && !isAuthenticated) {
    response = NextResponse.redirect(new URL("/sign-in", request.url));
  } else if (isPublicRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL("/", request.url));
  } else {
    response = NextResponse.next();
  }

  for (const parsed of refreshedCookies) {
    if (!parsed.value) {
      continue;
    }

    response.cookies.set(parsed.name, parsed.value, {
      path: parsed.path,
      httpOnly: parsed.httpOnly,
      secure: parsed.secure,
      sameSite: parsed.sameSite,
      maxAge: parsed.maxAge,
    });
  }

  return response;
}

export const config = {
  matcher: ["/notes/:path*", "/profile/:path*", "/sign-in", "/sign-up"],
};
