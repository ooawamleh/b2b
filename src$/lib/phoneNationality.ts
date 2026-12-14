const PREFIX_TO_NATIONALITY: Array<{ prefix: string; country: string; flag: string }> = [
  { prefix: '+962', country: 'الأردن (Jordan)', flag: '🇯🇴' },
  { prefix: '+966', country: 'السعودية (Saudi Arabia)', flag: '🇸🇦' },
  { prefix: '+971', country: 'الإمارات (UAE)', flag: '🇦🇪' },
  { prefix: '+974', country: 'قطر (Qatar)', flag: '🇶🇦' },
  { prefix: '+965', country: 'الكويت (Kuwait)', flag: '🇰🇼' },
  { prefix: '+973', country: 'البحرين (Bahrain)', flag: '🇧🇭' },
  { prefix: '+968', country: 'عُمان (Oman)', flag: '🇴🇲' },
  { prefix: '+970', country: 'فلسطين (Palestine)', flag: '🇵🇸' },
  { prefix: '+961', country: 'لبنان (Lebanon)', flag: '🇱🇧' },
  { prefix: '+20', country: 'مصر (Egypt)', flag: '🇪🇬' },
  { prefix: '+1', country: 'أمريكا / كندا (US/CA)', flag: '🌎' },
  { prefix: '+44', country: 'المملكة المتحدة (UK)', flag: '🇬🇧' },
];

export function detectNationalityFromPhone(phone: string): { country: string; flag: string } {
  const normalized = phone.replace(/\s+/g, '');
  if (normalized.startsWith('07')) {
    return { country: 'الأردن (Jordan)', flag: '🇯🇴' };
  }
  const match = PREFIX_TO_NATIONALITY.find((item) => normalized.startsWith(item.prefix));
  return match ? { country: match.country, flag: match.flag } : { country: 'دولي (International)', flag: '🌍' };
}

/**
 * إخفاء رقم هاتف الضيف لحماية الخصوصية حتى يتم تأكيد وصوله (Check-in)
 */
export function formatGuestPhonePrivacy(phone: string, isCheckedIn: boolean): string {
  if (isCheckedIn) return phone;
  return 'مخفي حتى الوصول (Hidden until Check-in)';
}