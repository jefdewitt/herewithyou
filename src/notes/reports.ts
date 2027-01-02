/** Why a reader can report a note. The values match the database's. */
export const REPORT_REASONS = [
  { label: 'Harmful or unsafe advice', value: 'harmful_advice' },
  { label: 'Abusive or inappropriate content', value: 'abusive' },
  { label: 'Personal information', value: 'personal_information' },
  { label: 'Spam', value: 'spam' },
  { label: 'Other', value: 'other' },
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]['value']

export function isReportReason(value: unknown): value is ReportReason {
  return REPORT_REASONS.some((reason) => reason.value === value)
}
