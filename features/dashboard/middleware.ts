import { NextResponse, NextRequest } from "next/server";

const basePath = "/dashboard";

// Native Edge-compatible GraphQL query runner for middleware
async function fetchMiddlewareGraphQL(request: NextRequest, query: string) {
  const url = `${request.nextUrl.origin}/api/graphql`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: request.headers.get("cookie") || "",
    },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    throw new Error(`GraphQL request failed with status ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    const message = json.errors.map((e: any) => e.message).join("\n");
    throw new Error(message);
  }

  return json.data;
}

// Lightweight check for redirectToInit status only
export async function checkInitStatus(request: NextRequest) {
  const query = `
    query redirectToInit {
      redirectToInit
    }
  `;

  try {
    const data = await fetchMiddlewareGraphQL(request, query);
    return Boolean(data?.redirectToInit);
  } catch (error) {
    console.error("Error checking init status:", error);
    return false;
  }
}

// Get authenticated user from the request (adapted for dashboard)
export async function getAuthenticatedUser(request: NextRequest) {
  const query = `
    query authenticatedItem {
      authenticatedItem {
        ... on User {
          id
          role {
            canAccessDashboard
          }
        }
      }
      redirectToInit
    }
  `;

  try {
    const data = await fetchMiddlewareGraphQL(request, query);
    return {
      user: data?.authenticatedItem || null,
      redirectToInit: Boolean(data?.redirectToInit),
    };
  } catch (error: any) {
    console.error("Auth check failed:", error?.message || error);
    return { user: null, redirectToInit: false };
  }
}

// Handles authentication and access control for dashboard routes
export async function handleDashboardRoutes(
  request: NextRequest,
  user: any,
  redirectToInit: boolean
) {
  const pathname = request.nextUrl.pathname;

  // Only handle dashboard routes
  if (!pathname.startsWith(basePath)) {
    return null;
  }

  const isInitRoute = pathname.startsWith(`${basePath}/init`);
  const isSigninRoute = pathname.startsWith(`${basePath}/signin`);
  const isNoAccessRoute = pathname.startsWith(`${basePath}/no-access`);
  const isResetRoute = pathname.startsWith(`${basePath}/reset`);
  const fromPath = request.nextUrl.searchParams.get("from");

  // Handle redirectToInit for dashboard routes
  if (redirectToInit) {
    if (!isInitRoute) {
      return NextResponse.redirect(new URL(`${basePath}/init`, request.url));
    }
    return NextResponse.next();
  }

  // Prevent access to init page if not needed (when redirectToInit is false)
  if (isInitRoute && !redirectToInit) {
    return NextResponse.redirect(new URL(basePath, request.url));
  }

  // Handle unauthenticated users
  if (!user && !isSigninRoute && !isResetRoute) {
    const signinUrl = new URL(`${basePath}/signin`, request.url);
    if (!isNoAccessRoute) {
      signinUrl.searchParams.set("from", request.nextUrl.pathname);
    }
    return NextResponse.redirect(signinUrl);
  }

  // Handle authenticated users trying to access signin
  if (user && (isSigninRoute || isResetRoute)) {
    if (fromPath && !fromPath.includes("no-access")) {
      return NextResponse.redirect(new URL(fromPath, request.url));
    }
    return NextResponse.redirect(new URL(basePath, request.url));
  }

  // Check role permissions
  if (user && !isNoAccessRoute && !user.role?.canAccessDashboard) {
    return NextResponse.redirect(new URL(`${basePath}/no-access`, request.url));
  }

  return NextResponse.next();
}