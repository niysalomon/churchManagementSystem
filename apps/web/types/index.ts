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

export const TIME_HERE_OPTIONS = [
  { value: TimeHereOption.LESS_THAN_1_MONTH, label: 'Less than 1 month' },
  { value: TimeHereOption.ONE_TO_SIX_MONTHS, label: '1–6 months' },
  { value: TimeHereOption.SIX_MONTHS_TO_1_YEAR, label: '6 months–1 year' },
  { value: TimeHereOption.ONE_TO_THREE_YEARS, label: '1–3 years' },
  { value: TimeHereOption.THREE_TO_FIVE_YEARS, label: '3–5 years' },
  { value: TimeHereOption.MORE_THAN_5_YEARS, label: 'More than 5 years' },
];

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

export const CHURCH_GROUP_OPTIONS = [
  { value: ChurchGroup.FATHERS_UNION, label: "Father's Union" },
  { value: ChurchGroup.MOTHERS_UNION, label: "Mother's Union" },
  { value: ChurchGroup.YOUTH_UNION, label: 'Youth Union' },
  { value: ChurchGroup.QUEENS, label: 'Queens' },
  { value: ChurchGroup.OTHERS, label: 'Others' },
];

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

export interface FacilityBookedSlot {
  id: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  bookedBy?: string;
}

export interface ChurchFacility {
  id: string;
  name: string;
  capacity: number | null;
  location: string | null;
  description: string | null;
  photoUrl: string | null;
  isAvailable: boolean;
  bookedSlots?: FacilityBookedSlot[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FacilityBooking {
  id: string;
  facilityId: string;
  christianId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  purpose: string;
  notes: string | null;
  status: BookingStatus;
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  facility?: ChurchFacility;
  christian?: Christian;
}

export interface ChurchServiceTask {
  id: string;
  serviceId: string;
  taskName: string;
  assignedTo: string;
  assignedChristianId: string | null;
  startTime: string | null;
  endTime: string | null;
  notes: string | null;
  sortOrder: number;
}

export interface ChurchService {
  id: string;
  title: string;
  serviceDate: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string | null;
  status: ServiceStatus;
  tasks: ChurchServiceTask[];
  churchSettings?: ChurchSettings;
  createdAt: string;
  updatedAt: string;
}

export interface ChristianRecommendation {
  id: string;
  christianId: string;
  recommendationNumber: string;
  purpose: string;
  recipientName: string;
  content: string;
  issueDate: string;
  validUntil: string | null;
  status: string;
  createdAt: string;
  christian?: Christian;
  churchSettings?: ChurchSettings;
}

export interface MarriageCertificate {
  id: string;
  christianId: string;
  certificateNumber: string;
  spouseFullName: string;
  spousePhone: string | null;
  marriageDate: string;
  marriagePlace: string;
  officiatingMinister: string;
  witnessOneName: string;
  witnessTwoName: string;
  issueDate: string;
  status: string;
  createdAt: string;
  christian?: Christian;
  churchSettings?: ChurchSettings;
}

export interface ChristianNote {
  id: string;
  christianId: string;
  title: string;
  category: NoteCategory;
  content: string;
  createdAt: string;
  author?: { firstName: string; lastName: string } | null;
}

export interface ChristianVisit {
  id: string;
  christianId: string;
  visitDate: string;
  visitType: VisitType;
  assignedVisitorName: string;
  assignedVisitorPhone: string | null;
  location: string | null;
  purpose: string;
  outcomeNotes: string | null;
  status: VisitStatus;
  christian?: Christian;
  createdAt: string;
}

export interface Homecell {
  id: string;
  name: string;
  description: string | null;
  location: string;
  leaderName: string;
  leaderPhone: string;
  status: HomecellStatus;
  memberCount?: number;
  christians?: Christian[];
  createdAt: string;
  updatedAt: string;
}

export interface ChristianCertificate {
  id: string;
  christianId: string;
  certificateNumber: string | null;
  issueDate: string | null;
  downloadExpiresAt: string | null;
  appliedAt: string | null;
  rejectionReason: string | null;
  issuedBy: string | null;
  certificateStatus: CertificateStatus;
  reissuedFromId: string | null;
  reissueReason: string | null;
  reprintCount: number;
  lastPrintedAt: string | null;
  createdAt: string;
  christian?: Christian;
  churchSettings?: ChurchSettings;
}

export interface Christian {
  id: string;
  registrationNumber: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string | null;
  timeYouHaveBeenHere: TimeHereOption;
  gender: Gender;
  homecellId: string | null;
  homecell: Homecell | null;
  profilePictureUrl: string | null;
  isBaptized: boolean;
  baptismDate: string | null;
  baptizedBy: string | null;
  baptismGodparent1: string | null;
  baptismGodparent2: string | null;
  baptismGodparent3: string | null;
  isConfirmed: boolean;
  confirmationDate: string | null;
  confirmedBy: string | null;
  confirmationGodparent1: string | null;
  confirmationGodparent2: string | null;
  confirmationGodparent3: string | null;
  hasGroup: boolean;
  churchGroup: ChurchGroup | null;
  otherGroupName: string | null;
  role: UserRole;
  otherRole: string | null;
  profileStatus: ProfileStatus;
  isDeleted: boolean;
  createdBy: string | null;
  certificates?: ChristianCertificate[];
  createdAt: string;
  updatedAt: string;
}

export interface ChurchSettings {
  id: string;
  churchName: string;
  churchLogoUrl: string | null;
  churchAddress: string;
  churchContactInfo: string;
  authorizedLeaderName: string;
  authorizedLeaderPosition: string;
  certificateFooterText: string | null;
  requireRegistrationApproval: boolean;
  updatedAt: string;
}

export interface UpcomingEvent {
  id: string;
  title: string;
  category: string;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  venue: string;
  description: string | null;
  photoUrl: string | null;
  isPublished: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalChristians: number;
  activeChristians: number;
  pendingRegistrations: number;
  suspendedChristians: number;
  inactiveChristians: number;
  totalHomecells: number;
  activeHomecells: number;
  christiansThisMonth: number;
  certificatesIssued: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ChristianDirectoryItem {
  id: string;
  registrationNumber: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: Gender;
  profileStatus: ProfileStatus;
  homecellName: string | null;
}

export interface AttendanceGroupSummary {
  id: string;
  name: string;
  description: string | null;
  representerId: string | null;
  representerIds?: string[];
  representer?: ChristianDirectoryItem | null;
  representers?: ChristianDirectoryItem[];
  isActive: boolean;
  canManageAttendance?: boolean;
  memberCount: number;
  eventCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface AttendanceGroupMemberItem {
  memberId: string;
  christianId: string;
  addedAt: string;
  christian: ChristianDirectoryItem;
}

export interface AttendanceEventSummary {
  id: string;
  groupId: string;
  title: string;
  eventType: string;
  eventDate: string;
  notes: string | null;
  applicationCount?: number;
  lastMarkedAt?: string | null;
  presentCount: number;
  totalPresentMarks?: number;
  recordedCount: number;
  totalMembers: number;
  createdAt: string;
}

export interface AttendancePermissionRequestItem {
  id: string;
  christianId?: string;
  christian?: ChristianDirectoryItem | null;
  groupId: string;
  groupName?: string;
  eventId: string | null;
  eventTitle: string | null;
  requestType: PermissionRequestType;
  requestDate: string;
  expectedArrivalTime: string | null;
  reason: string;
  status: PermissionRequestStatus;
  reviewNotes: string | null;
  createdAt: string;
}

export interface AttendanceGroupDetails {
  canManageAttendance: boolean;
  group: {
    id: string;
    name: string;
    description: string | null;
    representerId: string | null;
    representerIds?: string[];
    representer: ChristianDirectoryItem | null;
    representers?: ChristianDirectoryItem[];
    isActive: boolean;
    createdAt: string;
  };
  members: AttendanceGroupMemberItem[];
  events: AttendanceEventSummary[];
  permissionRequests: AttendancePermissionRequestItem[];
}

export interface GalleryPhoto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  url: string;
}

export interface GallerySummaryResponse {
  totalCount: number;
  totalBytes: number;
  photos: GalleryPhoto[];
}

export interface AttendanceRosterEntry {
  christianId: string;
  christian: ChristianDirectoryItem;
  isPresent: boolean;
  presentCount?: number;
  appliedCount?: number;
  remarks: string;
  markedAt: string | null;
  hasSavedRecord: boolean;
  permissionRequest?: {
    id: string;
    requestType: PermissionRequestType;
    status: PermissionRequestStatus;
    expectedArrivalTime: string | null;
    reason: string;
  } | null;
}

export interface AttendanceEventRosterResponse {
  canManageAttendance: boolean;
  event: {
    id: string;
    groupId: string;
    title: string;
    eventType: string;
    eventDate: string;
    notes: string | null;
    applicationCount?: number;
    lastMarkedAt?: string | null;
    groupName: string;
    representer: ChristianDirectoryItem | null;
    representers?: ChristianDirectoryItem[];
  };
  roster: AttendanceRosterEntry[];
  summary: {
    selectedDate?: string;
    hasSavedForDate?: boolean;
    recordedDates?: string[];
    totalMembers: number;
    presentCount: number;
    absentCount: number;
    attendanceRate: number;
    applicationCount?: number;
    totalPresentMarks?: number;
  };
}

export interface AttendanceGroupReport {
  group: {
    id: string;
    name: string;
    description: string | null;
    representer: ChristianDirectoryItem | null;
    representers?: ChristianDirectoryItem[];
  };
  filters: {
    fromDate: string | null;
    toDate: string | null;
  };
  summary: {
    totalMembers: number;
    totalEvents: number;
    overallAttendanceRate: number;
  };
  events: Array<{
    id: string;
    title: string;
    eventType: string;
    eventDate: string;
    applicationCount?: number;
    totalPresentMarks?: number;
    presentCount: number;
    absentCount: number;
    totalCount: number;
    rate: number;
  }>;
  members: Array<{
    christianId: string;
    christian: ChristianDirectoryItem;
    eventsHeld: number;
    attendedCount: number;
    absentCount: number;
    rate: number;
  }>;
}

export interface MyAttendanceResponse {
  summary: {
    totalGroups: number;
    totalEvents: number;
    attendedCount: number;
    missedCount: number;
    attendanceRate: number;
  };
  groups: Array<{
    groupId: string;
    groupName: string;
    totalEvents: number;
    attendedCount: number;
    missedCount: number;
    attendanceRate: number;
  }>;
  records: Array<{
    eventId: string;
    eventDate: string;
    eventTitle: string;
    eventType: string;
    groupId: string;
    groupName: string;
    status: 'PRESENT' | 'ABSENT' | 'PENDING';
    presentCount?: number;
    appliedCount?: number;
    applicationCount?: number;
    remarks: string | null;
    markedAt: string | null;
  }>;
  permissionRequests: AttendancePermissionRequestItem[];
}

export interface GalleryPhoto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  url: string;
}

export interface GallerySummaryResponse {
  totalCount: number;
  totalBytes: number;
  photos: GalleryPhoto[];
}

