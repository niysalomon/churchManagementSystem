'use client';

import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
  PasswordInput,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconKey } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AppShellLayout } from '@/components/AppShellLayout';
import { ProfilePictureField } from '@/components/ProfilePictureField';
import { useAuth } from '@/hooks/useAuth';
import {
  ChangePasswordValues,
  UpdateProfileValues,
  changePasswordSchema,
  updateProfileSchema,
} from '@/schemas';
import { apiFetch } from '@/services/api';
import {
  CHURCH_GROUP_OPTIONS,
  ChurchGroup,
  Gender,
  Homecell,
  PaginatedResponse,
  TIME_HERE_OPTIONS,
} from '@/types';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editOpened, { open: openEdit, close: closeEdit }] =
    useDisclosure(false);

  const { data: homecellsData } = useQuery({
    queryKey: ['homecells', 'active'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Homecell>>(
        '/homecells?activeOnly=true&limit=100',
      ),
  });

  const profileForm = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
  });

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        email: user.email || '',
        timeYouHaveBeenHere: user.timeYouHaveBeenHere,
        gender: user.gender,
        homecellId: user.homecellId || '',
        profilePictureUrl: user.profilePictureUrl || null,
        isBaptized: Boolean(user.isBaptized),
        baptismDate: user.baptismDate ? String(user.baptismDate).slice(0, 10) : '',
        baptizedBy: user.baptizedBy || '',
        baptismGodparent1: user.baptismGodparent1 || '',
        baptismGodparent2: user.baptismGodparent2 || '',
        baptismGodparent3: user.baptismGodparent3 || '',
        isConfirmed: Boolean(user.isConfirmed),
        confirmationDate: user.confirmationDate
          ? String(user.confirmationDate).slice(0, 10)
          : '',
        confirmedBy: user.confirmedBy || '',
        confirmationGodparent1: user.confirmationGodparent1 || '',
        confirmationGodparent2: user.confirmationGodparent2 || '',
        confirmationGodparent3: user.confirmationGodparent3 || '',
        hasGroup: Boolean(user.hasGroup),
        churchGroup: user.churchGroup || null,
        otherGroupName: user.otherGroupName || '',
      });
    }
  }, [user, profileForm]);

  const editIsBaptized = profileForm.watch('isBaptized');
  const editIsConfirmed = profileForm.watch('isConfirmed');
  const editHasGroup = profileForm.watch('hasGroup');
  const editChurchGroup = profileForm.watch('churchGroup');

  const handleProfileSave = async (values: UpdateProfileValues) => {
    try {
      await apiFetch('/christians/me', {
        method: 'PUT',
        body: JSON.stringify({
          ...values,
          email: values.email?.trim() || null,
          profilePictureUrl: values.profilePictureUrl || null,
          baptismDate: values.isBaptized ? values.baptismDate || null : null,
          baptizedBy: values.isBaptized
            ? values.baptizedBy?.trim() || null
            : null,
          baptismGodparent1: values.isBaptized
            ? values.baptismGodparent1?.trim() || null
            : null,
          baptismGodparent2: values.isBaptized
            ? values.baptismGodparent2?.trim() || null
            : null,
          baptismGodparent3: values.isBaptized
            ? values.baptismGodparent3?.trim() || null
            : null,
          confirmationDate: values.isConfirmed
            ? values.confirmationDate || null
            : null,
          confirmedBy: values.isConfirmed
            ? values.confirmedBy?.trim() || null
            : null,
          confirmationGodparent1: values.isConfirmed
            ? values.confirmationGodparent1?.trim() || null
            : null,
          confirmationGodparent2: values.isConfirmed
            ? values.confirmationGodparent2?.trim() || null
            : null,
          confirmationGodparent3: values.isConfirmed
            ? values.confirmationGodparent3?.trim() || null
            : null,
          hasGroup: Boolean(values.hasGroup),
          churchGroup: values.hasGroup ? values.churchGroup || null : null,
          otherGroupName:
            values.hasGroup && values.churchGroup === ChurchGroup.OTHERS
              ? values.otherGroupName?.trim() || null
              : null,
        }),
      });
      await refreshUser();
      closeEdit();
      notifications.show({
        title: 'Profile Updated',
        message: 'Your personal information has been saved.',
        color: 'green',
      });
    } catch (err) {
      notifications.show({
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Unable to update profile',
        color: 'red',
      });
    }
  };

  const handlePasswordChange = async (values: ChangePasswordValues) => {
    try {
      const res = await apiFetch<{ message: string }>(
        '/christians/me/password',
        {
          method: 'PATCH',
          body: JSON.stringify(values),
        },
      );
      passwordForm.reset();
      notifications.show({
        title: 'Password Changed',
        message: res.message,
        color: 'green',
      });
    } catch (err) {
      notifications.show({
        title: 'Password Change Failed',
        message: err instanceof Error ? err.message : 'Unable to change password',
        color: 'red',
      });
    }
  };

  const timeLabel =
    TIME_HERE_OPTIONS.find((o) => o.value === user?.timeYouHaveBeenHere)
      ?.label || user?.timeYouHaveBeenHere;

  return (
    <AppShellLayout>
      <Stack gap="lg">
        <Group justify="space-between">
          <div>
            <Title order={2}>My Christian Profile</Title>
            <Text size="sm" c="dimmed">
              View and manage your personal church membership information.
            </Text>
          </div>
          <Button leftSection={<IconEdit size={16} />} onClick={openEdit}>
            Edit Profile
          </Button>
        </Group>

        <Grid>
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Card withBorder padding="xl" radius="md">
              <Group justify="space-between" mb="md">
                <Group>
                  <button
                    type="button"
                    onClick={openEdit}
                    title="Click to edit profile photo"
                    className="cursor-pointer rounded-xl border-0 bg-transparent p-0 transition hover:opacity-85"
                  >
                    <Avatar
                      src={user?.profilePictureUrl || undefined}
                      size={88}
                      radius="md"
                      color="indigo"
                      className="border border-slate-200"
                    >
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}
                    </Avatar>
                  </button>
                  <div>
                    <Title order={4}>Personal Information</Title>
                    <Text size="xs" c="dimmed">
                      {user?.firstName} {user?.lastName} • Click photo to edit
                    </Text>
                  </div>
                </Group>
              </Group>
              <Grid gutter="md">
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    First Name
                  </Text>
                  <Text fw={500}>{user?.firstName}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Last Name
                  </Text>
                  <Text fw={500}>{user?.lastName}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Phone Number
                  </Text>
                  <Text fw={500}>{user?.phoneNumber}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Email Address
                  </Text>
                  <Text fw={500}>{user?.email || 'Not provided'}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Time You Have Been Here
                  </Text>
                  <Text fw={500}>{timeLabel}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Gender
                  </Text>
                  <Text fw={500}>
                    {user?.gender === Gender.MALE ? 'Male' : 'Female'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Assigned Homecell
                  </Text>
                  <Text fw={500}>
                    {user?.homecell?.name || 'Not assigned'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Profile Status
                  </Text>
                  <Badge color="green" variant="light">
                    {user?.profileStatus}
                  </Badge>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Registration Date
                  </Text>
                  <Text fw={500}>
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : '-'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Registration Number
                  </Text>
                  <Text fw={500}>{user?.registrationNumber}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Baptism
                  </Text>
                  <Text fw={500}>
                    {user?.isBaptized
                      ? `Yes (${user.baptismDate ? new Date(user.baptismDate).toLocaleDateString() : 'Date N/A'})`
                      : 'Not yet'}
                  </Text>
                  {user?.isBaptized && user.baptizedBy && (
                    <Text size="xs" c="dimmed">
                      Baptized by: {user.baptizedBy}
                    </Text>
                  )}
                  {user?.isBaptized &&
                    [
                      user.baptismGodparent1,
                      user.baptismGodparent2,
                      user.baptismGodparent3,
                    ].some(Boolean) && (
                      <Text size="xs" c="dimmed">
                        Godparents:{' '}
                        {[
                          user.baptismGodparent1,
                          user.baptismGodparent2,
                          user.baptismGodparent3,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </Text>
                    )}
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Confirmation
                  </Text>
                  <Text fw={500}>
                    {user?.isConfirmed
                      ? `Yes (${user.confirmationDate ? new Date(user.confirmationDate).toLocaleDateString() : 'Date N/A'})`
                      : 'Not yet'}
                  </Text>
                  {user?.isConfirmed && user.confirmedBy && (
                    <Text size="xs" c="dimmed">
                      Confirmed by: {user.confirmedBy}
                    </Text>
                  )}
                  {user?.isConfirmed &&
                    [
                      user.confirmationGodparent1,
                      user.confirmationGodparent2,
                      user.confirmationGodparent3,
                    ].some(Boolean) && (
                      <Text size="xs" c="dimmed">
                        Godparents:{' '}
                        {[
                          user.confirmationGodparent1,
                          user.confirmationGodparent2,
                          user.confirmationGodparent3,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </Text>
                    )}
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="xs" c="dimmed">
                    Church Group
                  </Text>
                  <Text fw={500}>
                    {user?.hasGroup && user.churchGroup
                      ? user.churchGroup === ChurchGroup.OTHERS
                        ? `Others${user.otherGroupName ? ` (${user.otherGroupName})` : ''}`
                        : CHURCH_GROUP_OPTIONS.find(
                            (o) => o.value === user.churchGroup,
                          )?.label || user.churchGroup
                      : 'None'}
                  </Text>
                </Grid.Col>
              </Grid>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 5 }}>
            <Card withBorder padding="xl" radius="md">
              <Group mb="md" gap="xs">
                <IconKey size={20} />
                <Title order={4}>Change Password</Title>
              </Group>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)}>
                <Stack gap="sm">
                  <PasswordInput
                    label="Current Password"
                    required
                    {...passwordForm.register('currentPassword')}
                    error={
                      passwordForm.formState.errors.currentPassword?.message
                    }
                  />
                  <PasswordInput
                    label="New Password"
                    required
                    {...passwordForm.register('newPassword')}
                    error={passwordForm.formState.errors.newPassword?.message}
                  />
                  <PasswordInput
                    label="Confirm New Password"
                    required
                    {...passwordForm.register('confirmPassword')}
                    error={
                      passwordForm.formState.errors.confirmPassword?.message
                    }
                  />
                  <Button
                    type="submit"
                    loading={passwordForm.formState.isSubmitting}
                    mt="xs"
                  >
                    Update Password
                  </Button>
                </Stack>
              </form>
            </Card>
          </Grid.Col>
        </Grid>

        <Modal
          opened={editOpened}
          onClose={closeEdit}
          title="Edit Personal Profile"
          size="lg"
        >
          <form onSubmit={profileForm.handleSubmit(handleProfileSave)}>
            <Stack gap="md">
              <Controller
                name="profilePictureUrl"
                control={profileForm.control}
                render={({ field }) => (
                  <ProfilePictureField
                    value={field.value}
                    onChange={field.onChange}
                    initials={`${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`}
                  />
                )}
              />

              <Grid>
                <Grid.Col span={6}>
                  <TextInput
                    label="First Name"
                    required
                    {...profileForm.register('firstName')}
                    error={profileForm.formState.errors.firstName?.message}
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput
                    label="Last Name"
                    required
                    {...profileForm.register('lastName')}
                    error={profileForm.formState.errors.lastName?.message}
                  />
                </Grid.Col>
              </Grid>

              <Grid>
                <Grid.Col span={6}>
                  <TextInput
                    label="Phone Number"
                    required
                    {...profileForm.register('phoneNumber')}
                    error={profileForm.formState.errors.phoneNumber?.message}
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput
                    label="Email Address (Optional)"
                    {...profileForm.register('email')}
                    error={profileForm.formState.errors.email?.message}
                  />
                </Grid.Col>
              </Grid>

              <Grid>
                <Grid.Col span={6}>
                  <Controller
                    name="timeYouHaveBeenHere"
                    control={profileForm.control}
                    render={({ field }) => (
                      <Select
                        label="Time You Have Been Here"
                        data={TIME_HERE_OPTIONS}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <Controller
                    name="gender"
                    control={profileForm.control}
                    render={({ field }) => (
                      <Select
                        label="Gender"
                        data={[
                          { value: Gender.MALE, label: 'Male' },
                          { value: Gender.FEMALE, label: 'Female' },
                        ]}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </Grid.Col>
              </Grid>

              <Controller
                name="homecellId"
                control={profileForm.control}
                render={({ field }) => (
                  <Select
                    label="Homecell"
                    searchable
                    data={(homecellsData?.items || []).map((hc) => ({
                      value: hc.id,
                      label: `${hc.name} — ${hc.location}`,
                    }))}
                    value={field.value}
                    onChange={field.onChange}
                    error={profileForm.formState.errors.homecellId?.message}
                  />
                )}
              />

              <Divider label="Sacraments" labelPosition="left" />

              <Controller
                name="isBaptized"
                control={profileForm.control}
                render={({ field }) => (
                  <Switch
                    label="Baptized"
                    checked={Boolean(field.value)}
                    onChange={(e) => field.onChange(e.currentTarget.checked)}
                  />
                )}
              />

              {editIsBaptized && (
                <Stack gap="xs">
                  <Grid>
                    <Grid.Col span={5}>
                      <TextInput
                        label="Baptism Date"
                        type="date"
                        required
                        {...profileForm.register('baptismDate')}
                        error={profileForm.formState.errors.baptismDate?.message}
                      />
                    </Grid.Col>
                    <Grid.Col span={7}>
                      <TextInput
                        label="Baptized By"
                        {...profileForm.register('baptizedBy')}
                      />
                    </Grid.Col>
                  </Grid>
                  <Grid>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Baptism Godparent 1"
                        {...profileForm.register('baptismGodparent1')}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Baptism Godparent 2"
                        {...profileForm.register('baptismGodparent2')}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Baptism Godparent 3"
                        {...profileForm.register('baptismGodparent3')}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              )}

              <Controller
                name="isConfirmed"
                control={profileForm.control}
                render={({ field }) => (
                  <Switch
                    label="Confirmed"
                    checked={Boolean(field.value)}
                    onChange={(e) => field.onChange(e.currentTarget.checked)}
                  />
                )}
              />

              {editIsConfirmed && (
                <Stack gap="xs">
                  <Grid>
                    <Grid.Col span={5}>
                      <TextInput
                        label="Confirmation Date"
                        type="date"
                        required
                        {...profileForm.register('confirmationDate')}
                        error={
                          profileForm.formState.errors.confirmationDate?.message
                        }
                      />
                    </Grid.Col>
                    <Grid.Col span={7}>
                      <TextInput
                        label="Confirmed By"
                        {...profileForm.register('confirmedBy')}
                      />
                    </Grid.Col>
                  </Grid>
                  <Grid>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Confirmation Godparent 1"
                        {...profileForm.register('confirmationGodparent1')}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Confirmation Godparent 2"
                        {...profileForm.register('confirmationGodparent2')}
                      />
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <TextInput
                        label="Confirmation Godparent 3"
                        {...profileForm.register('confirmationGodparent3')}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              )}

              <Controller
                name="hasGroup"
                control={profileForm.control}
                render={({ field }) => (
                  <Switch
                    label="Belongs to a Church Group"
                    checked={Boolean(field.value)}
                    onChange={(e) => {
                      const checked = e.currentTarget.checked;
                      field.onChange(checked);
                      if (!checked) {
                        profileForm.setValue('churchGroup', null);
                        profileForm.setValue('otherGroupName', '');
                      }
                    }}
                  />
                )}
              />

              {editHasGroup && (
                <Grid>
                  <Grid.Col
                    span={editChurchGroup === ChurchGroup.OTHERS ? 6 : 12}
                  >
                    <Controller
                      name="churchGroup"
                      control={profileForm.control}
                      render={({ field }) => (
                        <Select
                          label="Select Group"
                          placeholder="Choose a church group"
                          required
                          data={CHURCH_GROUP_OPTIONS}
                          value={field.value || null}
                          onChange={(val) => {
                            field.onChange((val as ChurchGroup) || null);
                            if (val !== ChurchGroup.OTHERS) {
                              profileForm.setValue('otherGroupName', '');
                            }
                          }}
                          error={profileForm.formState.errors.churchGroup?.message}
                        />
                      )}
                    />
                  </Grid.Col>
                  {editChurchGroup === ChurchGroup.OTHERS && (
                    <Grid.Col span={6}>
                      <TextInput
                        label="Other Group Name"
                        placeholder="Specify group name"
                        {...profileForm.register('otherGroupName')}
                      />
                    </Grid.Col>
                  )}
                </Grid>
              )}

              <Divider />
              <Group justify="flex-end">
                <Button variant="subtle" onClick={closeEdit}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={profileForm.formState.isSubmitting}
                >
                  Save Changes
                </Button>
              </Group>
            </Stack>
          </form>
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}

