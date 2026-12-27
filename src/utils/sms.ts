import type { ActivityItem } from '../types/crm';

type SmsDetails = Pick<ActivityItem, 'id' | 'dateGroup' | 'time' | 'actor' | 'smsProvider'> & {
  phoneNumber: string;
  body: string;
  smsStatus: NonNullable<ActivityItem['smsStatus']>;
};

const smsStatuses = {
  received: { statusLabel: 'دریافت‌شده', statusTone: 'primary' },
  delivered: { statusLabel: 'تحویل‌شده', statusTone: 'success' },
  failed: { statusLabel: 'ارسال ناموفق', statusTone: 'danger' },
} as const;

export function makeSmsActivity(details: SmsDetails): ActivityItem {
  return {
    ...details,
    type: 'sms',
    title: details.smsStatus === 'received' ? 'پیامک دریافتی' : 'پیامک ارسالی',
    ...smsStatuses[details.smsStatus],
  };
}
