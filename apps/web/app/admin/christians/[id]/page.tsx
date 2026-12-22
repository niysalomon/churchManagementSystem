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
  Select,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconAward,
  IconCalendarEvent,
  IconCheck,
  IconDownload,
  IconEdit,
  IconFileCertificate,
  IconHeartHandshake,
  IconNotes,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import {
  ChristianActionModalType,
  ChristianActionsModals,
} from '@/components/ChristianActionsModals';
import { ProfilePictureField } from '@/components/ProfilePictureField';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  CHURCH_GROUP_OPTIONS,
  Christian,
  ChristianCertificate,
  ChurchGroup,
  Gender,
  Homecell,
  PaginatedResponse,
  ProfileStatus,
  TIME_HERE_OPTIONS,
  UserRole,
} from '@/types';

export default function AdminChristianDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editOpened, { open: openEdit, close: closeEdit }] =
    useDisclosure(false);
  const [activeModal, setActiveModal] =
    useState<ChristianActionModalType>(null);

  const [formState, setFormState] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    gender: Gender.MALE,
    timeYouHaveBeenHere: TIME_HERE_OPTIONS[0].value,
    homecellId: '',
    profilePictureUrl: null as string | null,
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
    churchGroup: null as ChurchGroup | null,
    otherGroupName: '',
    profileStatus: ProfileStatus.ACTIVE,
    role: UserRole.CHRISTIAN,
    otherRole: '',
  });

  const { data: christian, isLoading } = useQuery({
    queryKey: ['christian', id],
    queryFn: () => apiFetch<Christian>(`/christians/${id}`),
    enabled: !!id,
  });

  const { data: homecells } = useQuery({
    queryKey: ['homecells', 'active'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Homecell>>(
        '/homecells?activeOnly=true&limit=100',
      ),
  });

  useEffect(() => {
    if (christian) {
      setFormState({
        firstName: christian.firstName,
        lastName: christian.lastName,
        phoneNumber: christian.phoneNumber,
        email: christian.email || '',
        gender: christian.gender,
        timeYouHaveBeenHere: christian.timeYouHaveBeenHere,
        homecellId: christian.homecellId || '',
        profilePictureUrl: christian.profilePictureUrl || null,
        isBaptized: Boolean(christian.isBaptized),
        baptismDate: christian.baptismDate
          ? String(christian.baptismDate).slice(0, 10)
          : '',
        baptizedBy: christian.baptizedBy || '',
        baptismGodparent1: christian.baptismGodparent1 || '',
        baptismGodparent2: christian.baptismGodparent2 || '',
        baptismGodparent3: christian.baptismGodparent3 || '',
        isConfirmed: Boolean(christian.isConfirmed),
        confirmationDate: christian.confirmationDate
          ? String(christian.confirmationDate).slice(0, 10)
          : '',
        confirmedBy: christian.confirmedBy || '',
        confirmationGodparent1: christian.confirmationGodparent1 || '',
        confirmationGodparent2: christian.confirmationGodparent2 || '',
        confirmationGodparent3: christian.confirmationGodparent3 || '',
        hasGroup: Boolean(christian.hasGroup),
        churchGroup: christian.churchGroup || null,
        otherGroupName: christian.otherGroupName || '',
        profileStatus: christian.profileStatus,
        role: christian.role,
        otherRole: christian.otherRole || '',
      });
    }
  }, [christian]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/christians/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...formState,
          email: formState.email.trim() || null,
          baptismDate: formState.isBaptized
            ? formState.baptismDate || null
            : null,
          baptizedBy: formState.isBaptized
            ? formState.baptizedBy.trim() || null
            : null,
          baptismGodparent1: formState.isBaptized
            ? formState.baptismGodparent1.trim() || null
            : null,
          baptismGodparent2: formState.isBaptized
            ? formState.baptismGodparent2.trim() || null
            : null,
          baptismGodparent3: formState.isBaptized
            ? formState.baptismGodparent3.trim() || null
            : null,
          confirmationDate: formState.isConfirmed
            ? formState.confirmationDate || null
            : null,
          confirmedBy: formState.isConfirmed
            ? formState.confirmedBy.trim() || null
            : null,
          confirmationGodparent1: formState.isConfirmed
            ? formState.confirmationGodparent1.trim() || null
            : null,
          confirmationGodparent2: formState.isConfirmed
            ? formState.confirmationGodparent2.trim() || null
            : null,
          confirmationGodparent3: formState.isConfirmed
            ? formState.confirmationGodparent3.trim() || null
            : null,
          hasGroup: formState.hasGroup,
          churchGroup: formState.hasGroup
            ? formState.churchGroup || null
            : null,
          otherGroupName:
            formState.hasGroup && formState.churchGroup === ChurchGroup.OTHERS
              ? formState.otherGroupName.trim() || null
              : null,
          otherRole: formState.otherRole.trim() || null,
        }),
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Updated',
        message: 'Christian record updated successfully.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['christian', id] });
      queryClient.invalidateQueries({ queryKey: ['christians'] });
      closeEdit();
    },
    onError: (err) => {
      notifications.show({
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Failed to update',
        color: 'red',
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status: ProfileStatus) =>
      apiFetch(`/christians/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ profileStatus: status }),
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Status Updated',
        message: 'Account status updated.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['christian', id] });
      queryClient.invalidateQueries({ queryKey: ['christians'] });
    },
  });

  const approveCertMutation = useMutation({
    mutationFn: (certId: string) =>
      apiFetch<ChristianCertificate>(`/certificates/${certId}/approve`, {
        method: 'POST',
      }),
    onSuccess: (cert) => {
      notifications.show({
        title: 'Certificate Approved',
        message: `Certificate ${cert.certificateNumber} issued.`,
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['christian', id] });
      queryClient.invalidateQueries({ queryKey: ['pending-certificates'] });
    },
  });

  const generateCertMutation = useMutation({
    mutationFn: () =>
      apiFetch<ChristianCertificate>(`/certificates/christians/${id}`, {
        method: 'POST',
      }),
    onSuccess: (cert) => {
      notifications.show({
        title: 'Certificate Generated',
        message: `Certificate ${cert.certificateNumber} is ready.`,
        color: 'green',
      });
      router.push(`/certificates/${cert.id}`);
    },
    onError: (err) => {
      notifications.show({
        title: 'Cannot Generate Certificate',
        message: err instanceof Error ? err.message : 'Failed',
        color: 'red',
      });
    },
  });

  if (isLoading || !christian) {
    return (
      <AppShellLayout requireAdmin>
        <Text c="dimmed">Loading Christian details...</Text>
      </AppShellLayout>
    );
  }

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between">
          <Group>
            <Button
              component={Link}
              href="/admin/christians"
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
            >
              Back
            </Button>
            <Avatar
              src={christian.profilePictureUrl || undefined}
              size={52}
              radius="md"
              color="indigo"
            >
              {christian.firstName[0]}
              {christian.lastName[0]}
            </Avatar>
            <div>
              <Group gap="xs">
                <Title order={2}>
                  {christian.firstName} {christian.lastName}
                </Title>
                <Badge variant="light">{christian.profileStatus}</Badge>
                {christian.isDeleted && (
                  <Badge color="red" variant="filled">
                    DELETED
                  </Badge>
                )}
              </Group>
              <Text size="xs" c="dimmed">
                Reg No: {christian.registrationNumber}
              </Text>
            </div>
          </Group>

          <Group wrap="wrap">
            {christian.profileStatus === ProfileStatus.PENDING && (
              <Button
                color="green"
                leftSection={<IconCheck size={16} />}
                onClick={() => statusMutation.mutate(ProfileStatus.ACTIVE)}
                loading={statusMutation.isPending}
              >
                Approve Registration
              </Button>
            )}
            <Button
              variant="light"
              leftSection={<IconEdit size={16} />}
              onClick={openEdit}
            >
              Edit Christian
            </Button>
            <Button
              variant="light"
              color="gray"
              leftSection={<IconNotes size={16} />}
              onClick={() => setActiveModal('notes')}
            >
              Notes
            </Button>
            <Button
              variant="light"
              color="teal"
              leftSection={<IconCalendarEvent size={16} />}
              onClick={() => setActiveModal('visits')}
            >
              Plan Visits
            </Button>
            {christian.profileStatus === ProfileStatus.ACTIVE &&
              !christian.isDeleted && (
                <>
                  <Button
                    variant="light"
                    color="blue"
                    leftSection={<IconFileCertificate size={16} />}
                    onClick={() => setActiveModal('recommendation')}
                  >
                    Recommendation
                  </Button>
                  <Button
                    variant="light"
                    color="pink"
                    leftSection={<IconHeartHandshake size={16} />}
                    onClick={() => setActiveModal('marriage')}
                  >
                    Marriage Cert
                  </Button>
                  <Button
                    leftSection={<IconAward size={16} />}
                    loading={generateCertMutation.isPending}
                    onClick={() => generateCertMutation.mutate()}
                  >
                    Generate Certificate
                  </Button>
                </>
              )}
          </Group>
        </Group>

        <Card withBorder padding="xl" radius="md">
          <Title order={4} mb="md">
            Member Profile Details
          </Title>
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Email
              </Text>
              <Text fw={500}>{christian.email || 'Not provided'}</Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Phone Number
              </Text>
              <Text fw={500}>{christian.phoneNumber}</Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Gender
              </Text>
              <Text fw={500}>
                {christian.gender === Gender.MALE ? 'Male' : 'Female'}
              </Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Assigned Homecell
              </Text>
              <Text fw={500}>{christian.homecell?.name || 'Unassigned'}</Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Time in Church
              </Text>
              <Text fw={500}>
                {TIME_HERE_OPTIONS.find(
                  (o) => o.value === christian.timeYouHaveBeenHere,
                )?.label || christian.timeYouHaveBeenHere}
              </Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Text size="xs" c="dimmed">
                Registration Date
              </Text>
              <Text fw={500}>
                {new Date(christian.createdAt).toLocaleDateString()}
              </Text>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Text size="xs" c="dimmed">
                Baptism
              </Text>
              <Text fw={500}>
                {christian.isBaptized
                  ? `Baptized on ${christian.baptismDate ? new Date(christian.baptismDate).toLocaleDateString() : 'N/A'}`
                  : 'Not baptized yet'}
              </Text>
              {christian.isBaptized && christian.baptizedBy && (
                <Text size="xs" c="dimmed">
                  Baptized by: {christian.baptizedBy}
                </Text>
              )}
              {christian.isBaptized &&
                [
                  christian.baptismGodparent1,
                  christian.baptismGodparent2,
                  christian.baptismGodparent3,
                ].some(Boolean) && (
                  <Text size="xs" c="dimmed">
                    Godparents:{' '}
                    {[
                      christian.baptismGodparent1,
                      christian.baptismGodparent2,
                      christian.baptismGodparent3,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                )}
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Text size="xs" c="dimmed">
                Confirmation
              </Text>
              <Text fw={500}>
                {christian.isConfirmed
                  ? `Confirmed on ${christian.confirmationDate ? new Date(christian.confirmationDate).toLocaleDateString() : 'N/A'}`
                  : 'Not confirmed yet'}
              </Text>
              {christian.isConfirmed && christian.confirmedBy && (
                <Text size="xs" c="dimmed">
                  Confirmed by: {christian.confirmedBy}
                </Text>
              )}
              {christian.isConfirmed &&
                [
                  christian.confirmationGodparent1,
                  christian.confirmationGodparent2,
                  christian.confirmationGodparent3,
                ].some(Boolean) && (
                  <Text size="xs" c="dimmed">
                    Godparents:{' '}
                    {[
                      christian.confirmationGodparent1,
                      christian.confirmationGodparent2,
                      christian.confirmationGodparent3,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                )}
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Text size="xs" c="dimmed">
                Church Group
              </Text>
              <Text fw={500}>
                {christian.hasGroup && christian.churchGroup
                  ? christian.churchGroup === ChurchGroup.OTHERS
                    ? `Others${christian.otherGroupName ? ` (${christian.otherGroupName})` : ''}`
                    : CHURCH_GROUP_OPTIONS.find(
                        (o) => o.value === christian.churchGroup,
                      )?.label || christian.churchGroup
                  : 'None'}
              </Text>
            </Grid.Col>
          </Grid>
        </Card>

        <Card withBorder padding="xl" radius="md">
          <Title order={4} mb="md">
            Issued Certificates History
          </Title>
          {christian.certificates && christian.certificates.length > 0 ? (
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Certificate No.</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Issue Date</Table.Th>
                  <Table.Th>Reprints</Table.Th>
                  <Table.Th ta="right">Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {christian.certificates.map((cert) => (
                  <Table.Tr key={cert.id}>
                    <Table.Td className="font-mono font-semibold">
                      {cert.certificateNumber || 'Pending Approval'}
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={
                          cert.certificateStatus === 'REVOKED' ||
                          cert.certificateStatus === 'REJECTED'
                            ? 'red'
                            : cert.certificateStatus === 'PENDING'
                              ? 'yellow'
                              : 'indigo'
                        }
                        variant="light"
                      >
                        {cert.certificateStatus}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {cert.issueDate
                        ? new Date(cert.issueDate).toLocaleDateString()
                        : '—'}
                    </Table.Td>
                    <Table.Td>{cert.reprintCount}</Table.Td>
                    <Table.Td ta="right">
                      {cert.certificateStatus === 'PENDING' ? (
                        <Button
                          size="xs"
                          color="green"
                          loading={approveCertMutation.isPending}
                          onClick={() => approveCertMutation.mutate(cert.id)}
                        >
                          Approve &amp; Issue
                        </Button>
                      ) : cert.certificateStatus === 'ISSUED' ||
                        cert.certificateStatus === 'REISSUED' ? (
                        <Group justify="flex-end" gap="xs">
                          <Button
                            component={Link}
                            href={`/certificates/${cert.id}`}
                            size="xs"
                            variant="light"
                          >
                            Preview &amp; Print
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            leftSection={<IconDownload size={14} />}
                            onClick={() =>
                              downloadPdfFile(
                                `/certificates/${cert.id}/pdf`,
                                `${cert.certificateNumber || 'certificate'}.pdf`,
                              )
                            }
                          >
                            PDF
                          </Button>
                        </Group>
                      ) : (
                        <Text size="xs" c="dimmed">
                          {cert.rejectionReason || 'Unavailable'}
                        </Text>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          ) : (
            <Text size="sm" c="dimmed">
              No certificates issued yet for this Christian.
            </Text>
          )}
        </Card>

        <Modal
          opened={editOpened}
          onClose={closeEdit}
          title="Edit Christian Information"
          size="lg"
        >
          <Stack gap="md">
            <ProfilePictureField
              value={formState.profilePictureUrl}
              onChange={(val) =>
                setFormState({ ...formState, profilePictureUrl: val })
              }
              initials={`${christian.firstName[0]}${christian.lastName[0]}`}
            />
            <Grid>
              <Grid.Col span={6}>
                <TextInput
                  label="First Name"
                  value={formState.firstName}
                  onChange={(e) =>
                    setFormState({ ...formState, firstName: e.currentTarget.value })
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Last Name"
                  value={formState.lastName}
                  onChange={(e) =>
                    setFormState({ ...formState, lastName: e.currentTarget.value })
                  }
                />
              </Grid.Col>
            </Grid>
            <Grid>
              <Grid.Col span={6}>
                <TextInput
                  label="Phone Number"
                  value={formState.phoneNumber}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      phoneNumber: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState({ ...formState, email: e.currentTarget.value })
                  }
                />
              </Grid.Col>
            </Grid>
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Homecell"
                  searchable
                  data={(homecells?.items || []).map((h) => ({
                    value: h.id,
                    label: h.name,
                  }))}
                  value={formState.homecellId}
                  onChange={(val) =>
                    setFormState({ ...formState, homecellId: val || '' })
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  label="Profile Status"
                  data={Object.values(ProfileStatus)}
                  value={formState.profileStatus}
                  onChange={(val) =>
                    setFormState({
                      ...formState,
                      profileStatus:
                        (val as ProfileStatus) || ProfileStatus.ACTIVE,
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Other Role (Optional)"
                  placeholder="e.g. IT"
                  description="Assign special access roles such as IT for Media Gallery management"
                  value={formState.otherRole}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      otherRole: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
            </Grid>
            <Divider label="Sacraments" labelPosition="left" />
            <Switch
              label="Baptized"
              checked={formState.isBaptized}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  isBaptized: e.currentTarget.checked,
                })
              }
            />
            {formState.isBaptized && (
              <Stack gap="xs">
                <Grid>
                  <Grid.Col span={5}>
                    <TextInput
                      label="Baptism Date"
                      type="date"
                      value={formState.baptismDate}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          baptismDate: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={7}>
                    <TextInput
                      label="Baptized By"
                      value={formState.baptizedBy}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          baptizedBy: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
                <Grid>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Baptism Godparent 1"
                      value={formState.baptismGodparent1}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          baptismGodparent1: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Baptism Godparent 2"
                      value={formState.baptismGodparent2}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          baptismGodparent2: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Baptism Godparent 3"
                      value={formState.baptismGodparent3}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          baptismGodparent3: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            )}
            <Switch
              label="Confirmed"
              checked={formState.isConfirmed}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  isConfirmed: e.currentTarget.checked,
                })
              }
            />
            {formState.isConfirmed && (
              <Stack gap="xs">
                <Grid>
                  <Grid.Col span={5}>
                    <TextInput
                      label="Confirmation Date"
                      type="date"
                      value={formState.confirmationDate}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          confirmationDate: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={7}>
                    <TextInput
                      label="Confirmed By"
                      value={formState.confirmedBy}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          confirmedBy: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
                <Grid>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Confirmation Godparent 1"
                      value={formState.confirmationGodparent1}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          confirmationGodparent1: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Confirmation Godparent 2"
                      value={formState.confirmationGodparent2}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          confirmationGodparent2: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                  <Grid.Col span={4}>
                    <TextInput
                      label="Confirmation Godparent 3"
                      value={formState.confirmationGodparent3}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          confirmationGodparent3: e.currentTarget.value,
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            )}
            <Switch
              label="Belongs to a Church Group"
              checked={formState.hasGroup}
              onChange={(e) => {
                const checked = e.currentTarget.checked;
                setFormState({
                  ...formState,
                  hasGroup: checked,
                  churchGroup: checked ? formState.churchGroup : null,
                  otherGroupName: checked ? formState.otherGroupName : '',
                });
              }}
            />
            {formState.hasGroup && (
              <Grid>
                <Grid.Col
                  span={formState.churchGroup === ChurchGroup.OTHERS ? 6 : 12}
                >
                  <Select
                    label="Select Group"
                    placeholder="Choose a church group"
                    required
                    data={CHURCH_GROUP_OPTIONS}
                    value={formState.churchGroup}
                    onChange={(val) =>
                      setFormState({
                        ...formState,
                        churchGroup: (val as ChurchGroup) || null,
                        otherGroupName:
                          val === ChurchGroup.OTHERS
                            ? formState.otherGroupName
                            : '',
                      })
                    }
                  />
                </Grid.Col>
                {formState.churchGroup === ChurchGroup.OTHERS && (
                  <Grid.Col span={6}>
                    <TextInput
                      label="Other Group Name"
                      placeholder="Specify group name"
                      value={formState.otherGroupName}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          otherGroupName: e.currentTarget.value,
                        })
                      }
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
                loading={updateMutation.isPending}
                onClick={() => updateMutation.mutate()}
              >
                Save Changes
              </Button>
            </Group>
          </Stack>
        </Modal>

        <ChristianActionsModals
          christian={christian}
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
        />
      </Stack>
    </AppShellLayout>
  );
}

