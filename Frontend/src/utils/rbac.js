/**
 * rbac.js — frontend RBAC helper for PestAI.
 *
 * Usage:
 *   import { hasAccess, isAdmin } from '../utils/rbac'
 *   if (hasAccess('admin', role)) { ... }   // Admin only
 *   if (hasAccess('viewer', role)) { ... }  // Any logged-in user
 */

/**
 * hasAccess — returns true if the current user's role satisfies the required level.
 * @param {'admin' | 'viewer'} required  - The minimum access level needed.
 * @param {string | null} userRole       - The current user's role from AuthContext.
 */
export function hasAccess(required, userRole) {
  if (!userRole) return false;
  if (required === "admin") return userRole === "Admin";
  return true; // 'viewer' level: any authenticated role passes
}

/** Shorthand: true only for Admins */
export const isAdmin = (role) => role === "Admin";

/** Shorthand: true for any authenticated user */
export const isAuthenticated = (role) => !!role;
