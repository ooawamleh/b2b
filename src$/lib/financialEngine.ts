import { VenueContractConfig } from './types';

export interface CommissionBreakdown {
  grossAmount: number;
  extractedTaxAndService: number;
  netCommissionableAmount: number;
  taweltiFee: number;
  venueNetPayout: number;
  appliedRuleDescription: string;
}

/**
 * حساب صافي الفاتورة وعمولة طاولتي بدقة 3 خانات عشرية (دينار أردني)
 * يدعم:
 * 1. الحجز العادي: دينار لكل شخص جالس (أو السعر المخصص في عقد المطعم)
 * 2. البري أوردر: 10% لأول 50 دينار + 5% لما فوق 50 دينار بحد أقصى (Cap) = 35 دينار
 * 3. خصم الضريبة والخدمة تلقائياً إذا كانت أسعار المطعم شاملة للضريبة
 */
export function calculateBookingFinancials(params: {
  hasPreorder: boolean;
  guestsCount: number;
  preorderGrossAmount: number;
  contract: VenueContractConfig;
}): CommissionBreakdown {
  const { hasPreorder, guestsCount, preorderGrossAmount, contract } = params;

  // الحالة 1: حجز عادي بدون طلب مسبق
  if (!hasPreorder || preorderGrossAmount <= 0) {
    const fee = Number((guestsCount * contract.perGuestFee).toFixed(3));
    return {
      grossAmount: 0,
      extractedTaxAndService: 0,
      netCommissionableAmount: 0,
      taweltiFee: fee,
      venueNetPayout: 0,
      appliedRuleDescription: `${guestsCount} ضيوف × ${contract.perGuestFee.toFixed(2)} JOD`,
    };
  }

  // الحالة 2: حجز مع طلب مسبق (Pre-order)
  let netAmount = preorderGrossAmount;
  let extractedTaxAndService = 0;

  if (contract.taxIncludedInPrices) {
    const combinedRate = (contract.taxPercentage + contract.serviceChargePercentage) / 100;
    netAmount = preorderGrossAmount / (1 + combinedRate);
    extractedTaxAndService = preorderGrossAmount - netAmount;
  }

  netAmount = Number(netAmount.toFixed(3));
  extractedTaxAndService = Number(extractedTaxAndService.toFixed(3));

  // حساب العمولة المتدرجة (10% لأول 50 دينار ثم 5%)
  let rawCommission = 0;
  if (netAmount <= contract.preorderTierThreshold) {
    rawCommission = netAmount * (contract.preorderTier1Rate / 100);
  } else {
    const firstTierFee = contract.preorderTierThreshold * (contract.preorderTier1Rate / 100);
    const secondTierFee =
      (netAmount - contract.preorderTierThreshold) * (contract.preorderTier2Rate / 100);
    rawCommission = firstTierFee + secondTierFee;
  }

  // تطبيق السقف الأعلى للعمولة (35 JOD)
  const cappedCommission = Number(
    Math.min(rawCommission, contract.preorderCommissionCap).toFixed(3)
  );

  const venueNetPayout = Number((preorderGrossAmount - cappedCommission).toFixed(3));

  return {
    grossAmount: preorderGrossAmount,
    extractedTaxAndService,
    netCommissionableAmount: netAmount,
    taweltiFee: cappedCommission,
    venueNetPayout,
    appliedRuleDescription:
      rawCommission > contract.preorderCommissionCap
        ? `تم تطبيق السقف الأعلى للعمولة (${contract.preorderCommissionCap} JOD)`
        : `10% لأول ${contract.preorderTierThreshold} JOD + 5% لما زاد`,
  };
}

/**
 * حساب عمولة تذاكر الفعاليات (10% من قيمة التذكرة)
 */
export function calculateTicketCommission(
  ticketPrice: number,
  quantity: number,
  rate = 10
): { totalSales: number; taweltiFee: number; venuePayout: number } {
  const totalSales = Number((ticketPrice * quantity).toFixed(3));
  const taweltiFee = Number((totalSales * (rate / 100)).toFixed(3));
  const venuePayout = Number((totalSales - taweltiFee).toFixed(3));
  return { totalSales, taweltiFee, venuePayout };
}

/**
 * التحقق من صلاحية المطعم لإلغاء الحجز بناءً على الوقت المتبقي
 * - أكثر من ساعتين: إلغاء مباشر مسموح
 * - بين 30 دقيقة وساعتين: طلب إلغاء فقط (Request Cancellation)
 * - أقل من 30 دقيقة: الإلغاء مغلق تماماً
 */
export function evaluateCancellationEligibility(bookingDateTimeISO: string): {
  mode: 'direct_cancel' | 'request_cancel' | 'locked';
  reason: string;
} {
  const now = new Date().getTime();
  const target = new Date(bookingDateTimeISO).getTime();
  const diffMinutes = (target - now) / (1000 * 60);

  if (diffMinutes > 120) {
    return { mode: 'direct_cancel', reason: 'متبقي أكثر من ساعتين على الموعد' };
  }
  if (diffMinutes >= 30) {
    return {
      mode: 'request_cancel',
      reason: 'متبقي أقل من ساعتين — يتطلب موافقة الضيف على الإلغاء',
    };
  }
  return {
    mode: 'locked',
    reason: 'لا يمكن إلغاء الحجز قبل الموعد بأقل من 30 دقيقة',
  };
}