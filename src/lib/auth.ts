import "server-only";

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// ============================================================
// ADMINISTRATOR TYPE
// ============================================================

export type AdminUser = {
  id: string;
  email: string;
};

// ============================================================
// GET AUTHORIZED ADMINISTRATOR
// ============================================================

export async function getAdminUser(): Promise<AdminUser | null> {

  const supabase = await createClient();

  // ----------------------------------------------------------
  // Verify Authenticated User
  // ----------------------------------------------------------

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // ----------------------------------------------------------
  // Verify Administrator Authorization
  // ----------------------------------------------------------

  const {
    data: isAdmin,
    error: adminError,
  } = await supabase.rpc("is_portfolio_admin");

  if (adminError || isAdmin !== true) {
    return null;
  }

  // ----------------------------------------------------------
  // Return Authorized Administrator
  // ----------------------------------------------------------

  return {
    id: user.id,
    email: user.email ?? "",
  };
}

// ============================================================
// REQUIRE ADMINISTRATOR ACCESS
// ============================================================

export async function requireAdmin(): Promise<AdminUser> {

  const admin = await getAdminUser();

  if (!admin) {
    notFound();
  }

  return admin;
}
