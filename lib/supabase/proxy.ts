import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  /*
   * If Supabase environment variables are missing,
   * allow the request to continue.
   */
  if (!supabaseUrl || !supabasePublishableKey) {
    console.error(
      "Supabase environment variables are missing in proxy."
    );

    return response;
  }

  /*
   * Create the Supabase server client.
   */
  const supabase = createServerClient(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          /*
           * Update request cookies first.
           */
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          /*
           * Re-create the response with the updated
           * request cookies.
           */
          response = NextResponse.next({
            request,
          });

          /*
           * Send the refreshed cookies back to the browser.
           */
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  /*
   * IMPORTANT:
   *
   * getUser() validates the authenticated user with
   * Supabase Auth and also allows Supabase SSR to
   * refresh the session when necessary.
   *
   * This is more reliable here than using getClaims()
   * for our route protection.
   */
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.log(
      "Supabase proxy auth check:",
      userError.message
    );
  }

  const pathname = request.nextUrl.pathname;

  /*
   * PUBLIC ROUTES
   */
  const publicRoutes = [
    "/",
    "/about",
    "/contact",
    "/services",
    "/electricians",
    "/shop",
    "/login",
    "/register",
    "/forgot-password",
  ];

  const isPublicRoute =
    publicRoutes.includes(pathname) ||
    pathname.startsWith("/electricians/") ||
    pathname.startsWith("/shop/");

  /*
   * CUSTOMER DASHBOARD
   */
  const isCustomerDashboard =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");

  /*
   * ELECTRICIAN DASHBOARD
   */
  const isElectricianDashboard =
    pathname === "/electrician-dashboard" ||
    pathname.startsWith("/electrician-dashboard/");

  /*
   * SELLER DASHBOARD
   */
  const isSellerDashboard =
    pathname === "/seller-dashboard" ||
    pathname.startsWith("/seller-dashboard/");

  /*
   * ADMIN AREA
   */
  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  /*
   * Is this a protected dashboard?
   */
  const isProtectedRoute =
    isCustomerDashboard ||
    isElectricianDashboard ||
    isSellerDashboard ||
    isAdminRoute;

  /*
   * If there is no authenticated user and the user
   * tries to open a protected page, send them to login.
   */
  if (!user && !isPublicRoute && isProtectedRoute) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";
    loginUrl.search = "";

    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  /*
   * IMPORTANT:
   *
   * Do NOT redirect authenticated users away from
   * /login or /register here.
   *
   * The login page itself handles the role-based
   * redirect after sign-in.
   *
   * This prevents a race between:
   *
   * signInWithPassword()
   *       ↓
   * session cookie update
   *       ↓
   * router.push()
   *       ↓
   * proxy authentication check
   */
  return response;
}