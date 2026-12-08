import { z } from 'zod';
import {
  ChurchGroup,
  Gender,
  HomecellStatus,
  ProfileStatus,
  TimeHereOption,
  UserRole,
} from '@/types';

const optionalEmailSchema = z
  .union([z.string().email('Enter a valid email address'), z.literal('')])
  .optional()
  .nullable();

export const christianRegistrationSchema = z
  .object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    phoneNumber: z.string().min(7, 'Enter a valid phone number'),
    email: optionalEmailSchema,
    timeYouHaveBeenHere: z.nativeEnum(TimeHereOption, {
      errorMap: () => ({ message: 'Please select how long you have been here' }),
    }),
    gender: z.nativeEnum(Gender, {
      errorMap: () => ({ message: 'Please select a gender' }),
    }),
    homecellId: z.string().uuid('Please select a homecell'),
    profilePictureUrl: z.string().optional().nullable(),
    isBaptized: z.boolean().optional(),
    baptismDate: z.string().optional().nullable(),
    baptizedBy: z.string().max(150).optional().nullable(),
    baptismGodparent1: z.string().max(150).optional().nullable(),
    baptismGodparent2: z.string().max(150).optional().nullable(),
    baptismGodparent3: z.string().max(150).optional().nullable(),
    isConfirmed: z.boolean().optional(),
    confirmationDate: z.string().optional().nullable(),
    confirmedBy: z.string().max(150).optional().nullable(),
    confirmationGodparent1: z.string().max(150).optional().nullable(),
    confirmationGodparent2: z.string().max(150).optional().nullable(),
    confirmationGodparent3: z.string().max(150).optional().nullable(),
    hasGroup: z.boolean().optional(),
    churchGroup: z.nativeEnum(ChurchGroup).optional().nullable(),
    otherGroupName: z.string().max(150).optional().nullable(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
    profileStatus: z.nativeEnum(ProfileStatus).optional(),
    role: z.nativeEnum(UserRole).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => !data.isBaptized || Boolean(data.baptismDate), {
    message: 'Please enter the baptism date',
    path: ['baptismDate'],
  })
  .refine((data) => !data.isConfirmed || Boolean(data.confirmationDate), {
    message: 'Please enter the confirmation date',
    path: ['confirmationDate'],
  })
  .refine((data) => !data.hasGroup || Boolean(data.churchGroup), {
    message: 'Please select a church group',
    path: ['churchGroup'],
  });

export type ChristianRegistrationValues = z.infer<
  typeof christianRegistrationSchema
>;

export const loginSchema = z.object({
  phoneNumber: z.string().min(5, 'Enter your registered phone number'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const updateProfileSchema = z
  .object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    phoneNumber: z.string().min(7, 'Enter a valid phone number'),
    email: optionalEmailSchema,
    timeYouHaveBeenHere: z.nativeEnum(TimeHereOption),
    gender: z.nativeEnum(Gender),
    homecellId: z.string().uuid('Please select a homecell'),
    profilePictureUrl: z.string().optional().nullable(),
    isBaptized: z.boolean().optional(),
    baptismDate: z.string().optional().nullable(),
    baptizedBy: z.string().max(150).optional().nullable(),
    baptismGodparent1: z.string().max(150).optional().nullable(),
    baptismGodparent2: z.string().max(150).optional().nullable(),
    baptismGodparent3: z.string().max(150).optional().nullable(),
    isConfirmed: z.boolean().optional(),
    confirmationDate: z.string().optional().nullable(),
    confirmedBy: z.string().max(150).optional().nullable(),
    confirmationGodparent1: z.string().max(150).optional().nullable(),
    confirmationGodparent2: z.string().max(150).optional().nullable(),
    confirmationGodparent3: z.string().max(150).optional().nullable(),
    hasGroup: z.boolean().optional(),
    churchGroup: z.nativeEnum(ChurchGroup).optional().nullable(),
    otherGroupName: z.string().max(150).optional().nullable(),
  })
  .refine((data) => !data.isBaptized || Boolean(data.baptismDate), {
    message: 'Please enter the baptism date',
    path: ['baptismDate'],
  })
  .refine((data) => !data.isConfirmed || Boolean(data.confirmationDate), {
    message: 'Please enter the confirmation date',
    path: ['confirmationDate'],
  })
  .refine((data) => !data.hasGroup || Boolean(data.churchGroup), {
    message: 'Please select a church group',
    path: ['churchGroup'],
  });

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const homecellSchema = z.object({
  name: z.string().min(2, 'Homecell name is required'),
  description: z.string().optional(),
  location: z.string().min(2, 'Location is required'),
  leaderName: z.string().min(2, 'Leader name is required'),
  leaderPhone: z.string().min(7, 'Leader phone is required'),
  status: z.nativeEnum(HomecellStatus),
});

export type HomecellValues = z.infer<typeof homecellSchema>;

export const churchSettingsSchema = z.object({
  churchName: z.string().min(2, 'Church name is required'),
  churchLogoUrl: z.string().nullable().optional(),
  churchAddress: z.string().min(2, 'Church address is required'),
  churchContactInfo: z.string().min(2, 'Contact information is required'),
  authorizedLeaderName: z.string().min(2, 'Leader name is required'),
  authorizedLeaderPosition: z.string().min(2, 'Leader position is required'),
  certificateFooterText: z.string().nullable().optional(),
  requireRegistrationApproval: z.boolean(),
});

export type ChurchSettingsValues = z.infer<typeof churchSettingsSchema>;
