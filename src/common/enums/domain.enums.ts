export enum UserRole {
  ADMIN = 'ADMIN',
  CHRISTIAN = 'CHRISTIAN',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export enum ProfileStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export enum TimeHereOption {
  LESS_THAN_1_MONTH = 'LESS_THAN_1_MONTH',
  ONE_TO_SIX_MONTHS = '1_TO_6_MONTHS',
  SIX_MONTHS_TO_1_YEAR = '6_MONTHS_TO_1_YEAR',
  ONE_TO_THREE_YEARS = '1_TO_3_YEARS',
  THREE_TO_FIVE_YEARS = '3_TO_5_YEARS',
  MORE_THAN_5_YEARS = 'MORE_THAN_5_YEARS',
}

export const TIME_HERE_LABELS: Record<TimeHereOption, string> = {
  [TimeHereOption.LESS_THAN_1_MONTH]: 'Less than 1 month',
  [TimeHereOption.ONE_TO_SIX_MONTHS]: '1–6 months',
  [TimeHereOption.SIX_MONTHS_TO_1_YEAR]: '6 months–1 year',
  [TimeHereOption.ONE_TO_THREE_YEARS]: '1–3 years',
  [TimeHereOption.THREE_TO_FIVE_YEARS]: '3–5 years',
  [TimeHereOption.MORE_THAN_5_YEARS]: 'More than 5 years',
};

export enum HomecellStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum CertificateStatus {
  PENDING = 'PENDING',
  ISSUED = 'ISSUED',
  REISSUED = 'REISSUED',
  REVOKED = 'REVOKED',
  REJECTED = 'REJECTED',
}

export enum RecommendationStatus {
  ISSUED = 'ISSUED',
  REVOKED = 'REVOKED',
}

export enum NoteCategory {
  PASTORAL = 'PASTORAL',
  ADMINISTRATIVE = 'ADMINISTRATIVE',
  COUNSELING = 'COUNSELING',
  FOLLOW_UP = 'FOLLOW_UP',
}

export enum VisitType {
  HOME_VISIT = 'HOME_VISIT',
  HOSPITAL_VISIT = 'HOSPITAL_VISIT',
  PASTORAL_FOLLOW_UP = 'PASTORAL_FOLLOW_UP',
  NEW_MEMBER_WELCOME = 'NEW_MEMBER_WELCOME',
  BEREAVEMENT_SUPPORT = 'BEREAVEMENT_SUPPORT',
}

export enum VisitStatus {
  PLANNED = 'PLANNED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ServiceStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ChurchGroup {
  FATHERS_UNION = 'FATHERS_UNION',
  MOTHERS_UNION = 'MOTHERS_UNION',
  YOUTH_UNION = 'YOUTH_UNION',
  QUEENS = 'QUEENS',
  OTHERS = 'OTHERS',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum PermissionRequestType {
  PERMISSION = 'PERMISSION',
  DELAY = 'DELAY',
}

export enum PermissionRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

