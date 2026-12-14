import React, { useState } from 'react';
import { BarChart3, Settings, Megaphone, Lightbulb, Send, CheckCircle2 } from 'lucide-react';
import { calculateBookingFinancials } from '../../lib/financialEngine';

export function AnalyticsOperationsGrowth() {
  const [section, setSection] = useState<'analytics' | 'operations' | 'ads' | 'tips'>('analytics');

  // إعدادات التشغيل والضرائب
  const [autoNoShow, setAutoNoShow] = useState(true);
  const [taxIncluded, setTaxIncluded] = useState(true);
  const [taxRate, setTaxRate] = useState(16);
  const [serviceRate, setServiceRate] = useState(5);
  const [cancelMessage, setCancelMessage] = useState(
    'نعتذر، نظراً لظرف تشغيلي طارئ نرجو الموافقة على إلغاء الحجز.'
  );

  // طلبات الإعلانات
  const [requestedAds, setRequestedAds] = useState<string[]>([]);

  // محاكاة حية للمحرك المالي على طلب بقيمة 120 دينار
  const sampleFinancial = calculateBookingFinancials({
    hasPreorder: true,
    guestsCount: 4,
    preorderGrossAmount: 120,
    contract: {
      paymentRoutingMode: 'platform_collect',
      perGuestFee: 1.0,
      preorderTier1Rate: 10,
      preorderTier2Rate: 5,
      preorderTierThreshold: 50,
      preorderCommissionCap: 35,
      ticketCommissionRate: 10,
      taxIncludedInPrices: taxIncluded,
      taxPercentage: taxRate,
      serviceChargePercentage: serviceRate,
    },
  });

  const adPackages = [
    {
      id: 'priority_listing',
      title: 'Priority Listing',
      desc: 'ظهور مطعمك في المراتب الأولى ضمن نتائج البحث والتصنيفات.',
    },
    {
      id: 'advertising_window',
      title: 'Advertising Window (Home Banner)',
      desc: 'بنر إعلاني بارز في الشاشة الرئيسية لتطبيق المستخدمين.',
    },
    {
      id: 'featured_badge',
      title: 'Featured Badge & Window',
      desc: 'شارة "Featured" ذهبية مع نافذة عرض مميزة تزيد نسبة النقر.',
    },
    {
      id: 'tawelti_campaign',
      title: 'Tawelti Seasonal Campaigns',
      desc: 'انضمام مطعمك ضمن حملات طاولتي التسويقية الكبرى وإشعارات Push.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Analytics, Operations & Growth</h2>
          <p className="text-sm text-[#4A606A]">
            التقارير المالية الصافية، إعدادات التشغيل والضرائب، وطلبات الحملات الإعلانية
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-[#F1F7EC] p-1.5 rounded-2xl">
          <button
            onClick={() => setSection('analytics')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
              section === 'analytics' ? 'bg-[#BDFF00] text-[#082F3D]' : 'text-[#4A606A]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Financials
          </button>
          <button
            onClick={() => setSection('operations')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
              section === 'operations' ? 'bg-[#075C84] text-white' : 'text-[#4A606A]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" /> Operations
          </button>
          <button
            onClick={() => setSection('ads')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
              section === 'ads' ? 'bg-[#082F3D] text-white' : 'text-[#4A606A]'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" /> Ads & Campaigns
          </button>
          <button
            onClick={() => setSection('tips')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
              section === 'tips' ? 'bg-[#BDFF00] text-[#082F3D]' : 'text-[#4A606A]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> Tawelti Tips
          </button>
        </div>
      </div>

      {/* 1. التحليلات والمحرك المالي */}
      {section === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
              <span className="text-xs text-[#4A606A] font-semibold">Gross Pre-order Sales</span>
              <p className="text-2xl font-extrabold text-[#082F3D] mt-1">5,000.00 JOD</p>
            </div>
            <div className="bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
              <span className="text-xs text-[#4A606A] font-semibold">Tawelti Commission (Cap 35 JOD)</span>
              <p className="text-2xl font-extrabold text-[#B91C1C] mt-1">372.00 JOD</p>
            </div>
            <div className="bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
              <span className="text-xs text-[#4A606A] font-semibold">Net Venue Payout</span>
              <p className="text-2xl font-extrabold text-[#15803D] mt-1">4,628.00 JOD</p>
            </div>
            <div className="bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
              <span className="text-xs text-[#4A606A] font-semibold">Guest Commitment Rate</span>
              <p className="text-2xl font-extrabold text-[#075C84] mt-1">91%</p>
            </div>
          </div>

          {/* معاينة حية لدقة المحرك المالي */}
          <div className="bg-white p-5 rounded-[20px] border border-[#E2E8DF] space-y-2">
            <h4 className="font-bold text-sm text-[#082F3D]">
              Live Commission Engine Verification (مثال على طلب بقيمة 120 JOD)
            </h4>
            <p className="text-xs text-[#4A606A]">
              • الضريبة والخدمة المستبعدة تلقائياً:{' '}
              <strong>{sampleFinancial.extractedTaxAndService.toFixed(3)} JOD</strong>
              {' · '}صافي المبلغ الخاضع للعمولة:{' '}
              <strong>{sampleFinancial.netCommissionableAmount.toFixed(3)} JOD</strong>
              {' · '}عمولة طاولتي المستحقة:{' '}
              <strong className="text-[#075C84]">{sampleFinancial.taweltiFee.toFixed(3)} JOD</strong>
            </p>
          </div>
        </div>
      )}

      {/* 2. إعدادات التشغيل (Operations) */}
      {section === 'operations' && (
        <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-5">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F9FFF0] border border-[#E2E8DF]">
            <div>
              <h4 className="font-bold text-sm text-[#082F3D]">Auto-Assign No-Shows</h4>
              <p className="text-xs text-[#4A606A]">
                تحويل الحجز تلقائياً إلى No-Show وتحرير الطاولة إذا تأخر الضيف أكثر من 15 دقيقة.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoNoShow}
              onChange={(e) => setAutoNoShow(e.target.checked)}
              className="w-5 h-5 accent-[#075C84]"
            />
          </div>

          <div className="p-4 rounded-2xl border border-[#E2E8DF] space-y-3">
            <label className="flex items-center gap-2 text-sm font-bold text-[#082F3D] cursor-pointer">
              <input
                type="checkbox"
                checked={taxIncluded}
                onChange={(e) => setTaxIncluded(e.target.checked)}
                className="w-4 h-4 accent-[#075C84]"
              />
              <span>أسعار المنيو شاملة للضريبة وبدل الخدمة (يخصمها النظام تلقائياً قبل حساب العمولة)</span>
            </label>

            {taxIncluded && (
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold mb-1">Tax Percentage (%)</label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Service Charge (%)</label>
                  <input
                    type="number"
                    value={serviceRate}
                    onChange={(e) => setServiceRate(Number(e.target.value))}
                    className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Default Request-Cancellation Message (تُرسل للضيف عند طلب إلغاء الحجز)
            </label>
            <textarea
              rows={3}
              value={cancelMessage}
              onChange={(e) => setCancelMessage(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl p-3 text-xs"
            />
          </div>
        </div>
      )}

      {/* 3. بوابة التسويق والإعلانات (Ads & Campaigns) */}
      {section === 'ads' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adPackages.map((pkg) => {
            const isRequested = requestedAds.includes(pkg.id);
            return (
              <div
                key={pkg.id}
                className="bg-white p-5 rounded-[20px] border border-[#E2E8DF] flex flex-col justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-base text-[#082F3D]">{pkg.title}</h4>
                  <p className="text-xs text-[#4A606A] mt-1">{pkg.desc}</p>
                </div>

                {isRequested ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4" /> تم إرسال طلبك لإدارة طاولتي — سنتواصل معك للتفعيل
                  </span>
                ) : (
                  <button
                    onClick={() => setRequestedAds((prev) => [...prev, pkg.id])}
                    className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#075C84] text-white text-xs font-bold"
                  >
                    <Send className="w-3.5 h-3.5 text-[#BDFF00]" />
                    <span>Request Activation</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. نصائح طاولتي لرفع الأداء */}
      {section === 'tips' && (
        <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-3">
          <h3 className="font-bold text-base text-[#082F3D]">Tawelti Performance Recommendations</h3>
          <div className="p-4 rounded-xl bg-[#F9FFF0] border border-[#E2E8DF] text-xs space-y-1">
            <p className="font-bold text-[#075C84]">1. فعّل عرض Happy Hour أيام الأحد والأربعاء</p>
            <p className="text-[#4A606A]">
              بيانات منطقتك تُظهر انخفاض الإشغال بنسبة 35% بين الساعة 4:00 و 7:00 مساءً.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F9FFF0] border border-[#E2E8DF] text-xs space-y-1">
            <p className="font-bold text-[#075C84]">2. أضف صوراً عالية الدقة لمنطقة Quiet Zone</p>
            <p className="text-[#4A606A]">
              المناطق المزودة بـ 3 صور واضحة تحقق معدل حجز أعلى بـ 2.4 مرة.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}