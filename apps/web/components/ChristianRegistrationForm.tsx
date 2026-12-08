'use client';

import {
  Button,
  Card,
  Divider,
  Grid,
  PasswordInput,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ChristianRegistrationValues,
  christianRegistrationSchema,
} from '@/schemas';
import { apiFetch } from '@/services/api';
import {
  CHURCH_GROUP_OPTIONS,
  ChurchGroup,
  Gender,
  Homecell,
  PaginatedResponse,
  ProfileStatus,
  TIME_HERE_OPTIONS,
  UserRole,
} from '@/types';

interface ChristianRegistrationFormProps {
  mode: 'self' | 'admin';
  onSubmit: (values: ChristianRegistrationValues) => Promise<void>;
  submitLabel?: string;
}

export function ChristianRegistrationForm({
  mode,
  onSubmit,
  submitLabel,
}: ChristianRegistrationFormProps) {
  const { data: homecellsData, isLoading: loadingHomecells } = useQuery({
    queryKey: ['homecells', 'active'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Homecell>>(
        '/homecells?activeOnly=true&limit=100',
      ),
  });

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChristianRegistrationValues>({
    resolver: zodResolver(christianRegistrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      gender: Gender.MALE,
      isBaptized: false,
      baptismDate: '',
      baptizedBy: '',
      baptismGodparent1: '',
      baptismGodparent2: '',
      baptismGodparent3: '',
      isConfirmed: false,
      confirmationDate: '',
      confirmedBy: '',
      confirmationGodparent1: '',
      confirmationGodparent2: '',
      confirmationGodparent3: '',
      hasGroup: false,
      churchGroup: null,
      otherGroupName: '',
      profileStatus: mode === 'admin' ? ProfileStatus.ACTIVE : undefined,
      role: UserRole.CHRISTIAN,
    },
  });

  const isBaptized = watch('isBaptized');
  const isConfirmed = watch('isConfirmed');
  const hasGroup = watch('hasGroup');
  const selectedGroup = watch('churchGroup');

  const homecellOptions = (homecellsData?.items || []).map((hc) => ({
    value: hc.id,
    label: `${hc.name} — ${hc.location}`,
  }));

  const handleFormSubmit = async (values: ChristianRegistrationValues) => {
    const basePayload: ChristianRegistrationValues = {
      firstName: values.firstName,
      lastName: values.lastName,
      phoneNumber: values.phoneNumber,
      email: values.email?.trim() || null,
      timeYouHaveBeenHere: values.timeYouHaveBeenHere,
      gender: values.gender,
      homecellId: values.homecellId,
      isBaptized: Boolean(values.isBaptized),
      baptismDate: values.isBaptized ? values.baptismDate || null : null,
      baptizedBy: values.isBaptized ? values.baptizedBy?.trim() || null : null,
      baptismGodparent1: values.isBaptized
        ? values.baptismGodparent1?.trim() || null
        : null,
      baptismGodparent2: values.isBaptized
        ? values.baptismGodparent2?.trim() || null
        : null,
      baptismGodparent3: values.isBaptized
        ? values.baptismGodparent3?.trim() || null
        : null,
      isConfirmed: Boolean(values.isConfirmed),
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
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    if (mode === 'admin') {
      basePayload.role = UserRole.CHRISTIAN;
      basePayload.profileStatus = ProfileStatus.ACTIVE;
    }

    await onSubmit(basePayload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <Stack gap="md">
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput
              label="First Name"
              placeholder="e.g. Alice"
              required
              {...register('firstName')}
              error={errors.firstName?.message}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput
              label="Last Name"
              placeholder="e.g. Uwimana"
              required
              {...register('lastName')}
              error={errors.lastName?.message}
            />
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput
              label="Phone Number (used to login)"
              placeholder="+250 788 000 000"
              required
              {...register('phoneNumber')}
              error={errors.phoneNumber?.message}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput
              label="Email Address (Optional)"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              error={errors.email?.message}
            />
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Controller
              name="timeYouHaveBeenHere"
              control={control}
              render={({ field }) => (
                <Select
                  label="Time You Have Been Here"
                  placeholder="Select duration"
                  required
                  data={TIME_HERE_OPTIONS}
                  value={field.value || null}
                  onChange={field.onChange}
                  error={errors.timeYouHaveBeenHere?.message}
                />
              )}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <Select
                  label="Gender"
                  placeholder="Select gender"
                  required
                  data={[
                    { value: Gender.MALE, label: 'Male' },
                    { value: Gender.FEMALE, label: 'Female' },
                  ]}
                  value={field.value || null}
                  onChange={field.onChange}
                  error={errors.gender?.message}
                />
              )}
            />
          </Grid.Col>
        </Grid>

        <Controller
          name="homecellId"
          control={control}
          render={({ field }) => (
            <Select
              label="Homecell"
              placeholder={
                loadingHomecells
                  ? 'Loading active homecells...'
                  : 'Search and select your homecell'
              }
              searchable
              nothingFoundMessage="No active homecell found"
              required
              data={homecellOptions}
              value={field.value || null}
              onChange={field.onChange}
              error={errors.homecellId?.message}
            />
          )}
        />

        {/* Sacraments & Church Group */}
        <Card withBorder radius="md" padding="md" bg="slate.0">
          <Stack gap="sm">
            <div>
              <Text fw={600} size="sm">
                Sacraments &amp; Church Group
              </Text>
              <Text size="xs" c="dimmed">
                Toggle if you have received Baptism, Confirmation, or belong to
                a parish group.
              </Text>
            </div>

            <Controller
              name="isBaptized"
              control={control}
              render={({ field }) => (
                <Switch
                  label="Baptized"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.currentTarget.checked)}
                />
              )}
            />

            {isBaptized && (
              <Stack gap="xs">
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 5 }}>
                    <TextInput
                      label="Baptism Date"
                      type="date"
                      required
                      {...register('baptismDate')}
                      error={errors.baptismDate?.message}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 7 }}>
                    <TextInput
                      label="Baptized By"
                      placeholder="e.g. Rev. Dr. Samuel Habimana"
                      {...register('baptizedBy')}
                      error={errors.baptizedBy?.message}
                    />
                  </Grid.Col>
                </Grid>
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Baptism Godparent 1"
                      placeholder="Full name"
                      {...register('baptismGodparent1')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Baptism Godparent 2"
                      placeholder="Full name"
                      {...register('baptismGodparent2')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Baptism Godparent 3"
                      placeholder="Full name"
                      {...register('baptismGodparent3')}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            )}

            <Divider />

            <Controller
              name="isConfirmed"
              control={control}
              render={({ field }) => (
                <Switch
                  label="Confirmed"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.currentTarget.checked)}
                />
              )}
            />

            {isConfirmed && (
              <Stack gap="xs">
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 5 }}>
                    <TextInput
                      label="Confirmation Date"
                      type="date"
                      required
                      {...register('confirmationDate')}
                      error={errors.confirmationDate?.message}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 7 }}>
                    <TextInput
                      label="Confirmed By"
                      placeholder="e.g. Rt. Rev. Bishop Nathan Amooti"
                      {...register('confirmedBy')}
                      error={errors.confirmedBy?.message}
                    />
                  </Grid.Col>
                </Grid>
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Confirmation Godparent 1"
                      placeholder="Full name"
                      {...register('confirmationGodparent1')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Confirmation Godparent 2"
                      placeholder="Full name"
                      {...register('confirmationGodparent2')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 4 }}>
                    <TextInput
                      label="Confirmation Godparent 3"
                      placeholder="Full name"
                      {...register('confirmationGodparent3')}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            )}

            <Divider />

            <Controller
              name="hasGroup"
              control={control}
              render={({ field }) => (
                <Switch
                  label="Belongs to a Church Group"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.currentTarget.checked)}
                />
              )}
            />

            {hasGroup && (
              <Grid>
                <Grid.Col span={{ base: 12, sm: selectedGroup === ChurchGroup.OTHERS ? 6 : 12 }}>
                  <Controller
                    name="churchGroup"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Select Group"
                        placeholder="Choose church group"
                        required
                        data={CHURCH_GROUP_OPTIONS}
                        value={field.value || null}
                        onChange={field.onChange}
                        error={errors.churchGroup?.message}
                      />
                    )}
                  />
                </Grid.Col>
                {selectedGroup === ChurchGroup.OTHERS && (
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Other Group Name"
                      placeholder="Enter group name"
                      {...register('otherGroupName')}
                    />
                  </Grid.Col>
                )}
              </Grid>
            )}
          </Stack>
        </Card>

        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PasswordInput
              label="Password"
              placeholder="Minimum 8 characters"
              required
              {...register('password')}
              error={errors.password?.message}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PasswordInput
              label="Confirm Password"
              placeholder="Re-enter password"
              required
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
          </Grid.Col>
        </Grid>

        <Button type="submit" loading={isSubmitting} size="md" fullWidth mt="xs">
          {submitLabel ||
            (mode === 'admin' ? 'Register Christian' : 'Submit Registration')}
        </Button>
      </Stack>
    </form>
  );
}
