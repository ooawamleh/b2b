export type StaffRole = 'owner' | 'operations_manager' | 'host_cashier';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancellation_requested'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface VenueContractConfig {
  paymentRoutingMode: 'platform_collect' | 'direct_merchant';
  perGuestFee: number; // Default 1.00 JOD
  preorderTier1Rate: number; // Default 10%
  preorderTier2Rate: number; // Default 5%
  preorderTierThreshold: number; // Default 50 JOD
  preorderCommissionCap: number; // Approved Cap: 35 JOD
  ticketCommissionRate: number; // Default 10%
  taxIncludedInPrices: boolean;
  taxPercentage: number; // e.g., 16%
  serviceChargePercentage: number; // e.g., 5%
}

export interface PreorderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  guestUserId: string;
  guestName: string;
  guestPhone: string; // Masked in UI until checkedInAt is populated
  zoneId: string;
  zoneName: string;
  bookingDate: string; // YYYY-MM-DD
  bookingTime: string; // HH:mm
  guestsCount: number;
  specialRequest?: string;
  status: BookingStatus;
  visitCount: number;
  isVip: boolean;
  isBlacklisted: boolean;
  checkedInAt?: string;
  checkedInMethod?: 'guest_table_qr' | 'staff_scanner';
  checkedOutAt?: string;
  finalBillEnteredByVenue?: number;
  checkoutStaffNote?: string;
  hasPreorder: boolean;
  serveTiming?: string;
  preorderItems: PreorderItem[];
  preorderGrossAmount: number;
}