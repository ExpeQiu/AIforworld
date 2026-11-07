import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/((?!login|api/auth|api/health|api/public|api/agent|_next|favicon.ico).*)"],
};
