import { StaffRole } from './types';

export type DashboardRouteKey =
  | 'live_floor'
  | 'reservations'
  | 'venue_zones'
  | 'menu'
  | 'offers_events'
  | 'guests_reviews'
  | 'analytics_ops';

const ROLE_PERMISSIONS: Record<StaffRole, DashboardRouteKey[]> = {
  owner: [
    'live_floor',
    'reservations',
    'venue_zones',
    'menu',
    'offers_events',
    'guests_reviews',
    'analytics_ops',
  ],
  operations_manager: [
    'live_floor',
    'reservations',
    'venue_zones',
    'menu',
    'offers_events',
    'guests_reviews',
  ],
  host_cashier: ['live_floor', 'reservations'],
};

export function canAccessRoute(role: StaffRole, route: DashboardRouteKey): boolean {
  return ROLE_PERMISSIONS[role]?.includes(route) ?? false;
}

export function canViewFinancials(role: StaffRole): boolean {
  return role === 'owner';
}

export function canEditShiftNotes(role: StaffRole): boolean {
  return role === 'owner' || role === 'operations_manager';
}