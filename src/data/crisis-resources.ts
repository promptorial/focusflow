export interface CrisisResource {
  country: string;
  countryCode: string;
  phoneName: string;
  phoneNumber: string;
  textName?: string;
  textNumber?: string;
  note?: string;
}

export const CRISIS_RESOURCES: CrisisResource[] = [
  { country: 'United States', countryCode: 'US', phoneName: 'Suicide & Crisis Lifeline', phoneNumber: '988', textName: 'Crisis Text Line', textNumber: '741741' },
  { country: 'United Kingdom', countryCode: 'GB', phoneName: 'Samaritans', phoneNumber: '116 123', textName: 'Shout', textNumber: '85258' },
  { country: 'Canada', countryCode: 'CA', phoneName: 'Talk Suicide Canada', phoneNumber: '1-833-456-4566', textName: 'Crisis Text Line', textNumber: '686868' },
  { country: 'Australia', countryCode: 'AU', phoneName: 'Lifeline', phoneNumber: '13 11 14', textName: 'Crisis Text', textNumber: '0477 13 11 14' },
  { country: 'Germany', countryCode: 'DE', phoneName: 'Telefonseelsorge', phoneNumber: '0800 111 0 111' },
  { country: 'Japan', countryCode: 'JP', phoneName: 'TELL Lifeline', phoneNumber: '03-5774-0992' },
  { country: 'India', countryCode: 'IN', phoneName: 'iCall', phoneNumber: '9152987821', note: 'Mon-Sat, 8am-10pm IST' },
  { country: 'Brazil', countryCode: 'BR', phoneName: 'CVV', phoneNumber: '188' },
  { country: 'South Africa', countryCode: 'ZA', phoneName: 'SADAG', phoneNumber: '0800 567 567' },
  { country: 'Nigeria', countryCode: 'NG', phoneName: 'SURPIN', phoneNumber: '+234 806 210 6493' },
  { country: 'Mexico', countryCode: 'MX', phoneName: 'SAPTEL', phoneNumber: '55 5259-8121' },
  { country: 'South Korea', countryCode: 'KR', phoneName: 'Mental Health Crisis Line', phoneNumber: '1577-0199' },
  { country: 'Saudi Arabia', countryCode: 'SA', phoneName: 'Mental Health Helpline', phoneNumber: '920033360' },
  { country: 'New Zealand', countryCode: 'NZ', phoneName: 'Lifeline', phoneNumber: '0800 543 354' },
  { country: 'Ireland', countryCode: 'IE', phoneName: 'Samaritans', phoneNumber: '116 123' },
  { country: 'France', countryCode: 'FR', phoneName: 'SOS Amitié', phoneNumber: '09 72 39 40 50' },
  { country: 'Netherlands', countryCode: 'NL', phoneName: '113 Zelfmoordpreventie', phoneNumber: '0900-0113' },
  { country: 'Spain', countryCode: 'ES', phoneName: 'Teléfono de la Esperanza', phoneNumber: '717 003 717' },
  { country: 'Italy', countryCode: 'IT', phoneName: 'Telefono Amico', phoneNumber: '02 2327 2327' },
  { country: 'Philippines', countryCode: 'PH', phoneName: 'Hopeline', phoneNumber: '0917-558-4673' },
];

export function getCrisisResourcesForLocale(localeOrCountryCode?: string): CrisisResource[] {
  if (!localeOrCountryCode) return CRISIS_RESOURCES.filter(r => r.countryCode === 'US');

  const code = localeOrCountryCode.includes('-')
    ? localeOrCountryCode.split('-').pop()?.toUpperCase()
    : localeOrCountryCode.toUpperCase();

  const local = CRISIS_RESOURCES.filter(r => r.countryCode === code);
  if (local.length > 0) return local;

  // Default to US
  return CRISIS_RESOURCES.filter(r => r.countryCode === 'US');
}
