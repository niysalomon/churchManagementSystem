'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Grid,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAward,
  IconCalendarEvent,
  IconCalendarPlus,
  IconCheck,
  IconClockHour4,
  IconDownload,
  IconEdit,
  IconHomeHeart,
  IconPlus,
  IconPrinter,
  IconUserCheck,
  IconUserOff,
  IconUserPlus,
  IconUsers,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { ServiceScheduleModal } from '@/components/ServiceScheduleModal';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  Christian,
  ChristianCertificate,
  ChristianVisit,
  ChurchService,
  DashboardStats,
  PaginatedResponse,
  ProfileStatus,
  ServiceStatus,
  VisitStatus,
} from '@/types';

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ChurchService | null>(
    null,
  );

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiFetch<DashboardStats>('/dashboard/stats'),
  });

  const { data: pendingData } = useQuery({
    queryKey: ['christians', 'pending-preview'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Christian>>(
        '/christians?profileStatus=PENDING&limit=5',
      ),
  });

  const { data: services } = useQuery({
    queryKey: ['church-services'],
    queryFn: () => apiFetch<ChurchService[]>('/church-services'),
  });

  const { data: visits } = useQuery({
    queryKey: ['all-visits'],
    queryFn: () => apiFetch<ChristianVisit[]>('/christians/visits/all'),
  });

  const { data: pendingCertificates } = useQuery({
    queryKey: ['pending-certificates'],
    queryFn: () => apiFetch<ChristianCertificate[]>('/certificates/pending'),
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
      queryClient.invalidateQueries({ queryKey: ['pending-certificates'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
  });

  const rejectCertMutation = useMutation({
    mutationFn: (certId: string) =>
      apiFetch(`/certificates/${certId}/reject`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Application Declined',
        message: 'Certificate application has been declined.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['pending-certificates'] });
    },
  });

  const updateVisitStatus = useMutation({
    mutationFn: ({ visitId, status }: { visitId: string; status: VisitStatus }) =>
      apiFetch(`/christians/visits/${visitId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-visits'] });
    },
  });

  const statCards = [
    {
      label: 'Total Christians',
      value: stats?.totalChristians ?? 0,
      icon: IconUsers,
      color: 'indigo',
    },
    {
      label: 'Active Christians',
      value: stats?.activeChristians ?? 0,
      icon: IconUserCheck,
      color: 'green',
    },
    {
      label: 'Pending Registrations',
      value: stats?.pendingRegistrations ?? 0,
      icon: IconClockHour4,
      color: 'yellow',
    },
    {
      label: 'Suspended Christians',
      value: stats?.suspendedChristians ?? 0,
      icon: IconUserOff,
      color: 'red',
    },
    {
      label: 'Total Homecells',
      value: stats?.totalHomecells ?? 0,
      icon: IconHomeHeart,
      color: 'teal',
    },
    {
      label: 'Registered This Month',
      value: stats?.christiansThisMonth ?? 0,
      icon: IconCalendarPlus,
      color: 'blue',
    },
    {
      label: 'Certificates Issued',
      value: stats?.certificatesIssued ?? 0,
      icon: IconAward,
      color: 'amber',
    },
  ];

  const todayKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const upcomingServices = (services || []).filter((svc) => {
    const d = new Date(svc.createdAt);
    if (Number.isNaN(d.getTime())) return false;
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return k === todayKey;
  });
  const plannedVisits = visits || [];

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" className="no-print" wrap="wrap">
          <div>
            <Title order={2}>Administrator Dashboard</Title>
            <Text size="sm" c="dimmed">
              Overview of church membership, schedules, assigned visit plans,
              and registration certificates.
            </Text>
          </div>
          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={() => window.print()}
            >
              Print Schedules
            </Button>
            <Button
              color="teal"
              leftSection={<IconPlus size={16} />}
              onClick={() => {
                setEditingService(null);
                setScheduleModalOpen(true);
              }}
            >
              Schedule
            </Button>
            <Button
              component={Link}
              href="/admin/events"
              variant="light"
              color="indigo"
              leftSection={<IconCalendarEvent size={16} />}
            >
              Events
            </Button>
            <Button
              component={Link}
              href="/admin/facilities"
              variant="light"
              color="teal"
              leftSection={<IconHomeHeart size={16} />}
            >
              Bookings
            </Button>
            <Button
              component={Link}
              href="/admin/attendance"
              variant="light"
              color="blue"
              leftSection={<IconUsers size={16} />}
            >
              Groups &amp; Attendance
            </Button>
            <Button
              component={Link}
              href="/admin/christians/register"
              leftSection={<IconUserPlus size={16} />}
            >
              Christian
            </Button>
          </Group>
        </Group>

        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md" className="no-print">
          {statCards.map((card) => (
            <Card key={card.label} withBorder padding="lg" radius="md">
              <Group justify="space-between">
                <div>
                  <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                    {card.label}
                  </Text>
                  <Text size="xl" fw={700} mt={4}>
                    {card.value}
                  </Text>
                </div>
                <ThemeIcon size={42} radius="md" variant="light" color={card.color}>
                  <card.icon size={22} />
                </ThemeIcon>
              </Group>
            </Card>
          ))}
        </SimpleGrid>

        {/* Schedules: Church Services & Assigned Visit Plans */}
        <Grid className="no-print">
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group justify="space-between" mb="md" wrap="wrap">
                <Group gap="xs">
                  <IconCalendarEvent size={20} className="text-indigo-700" />
                  <Title order={4}>Scheduled Church Services &amp; Tasks</Title>
                </Group>
                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<IconPlus size={14} />}
                    onClick={() => {
                      setEditingService(null);
                      setScheduleModalOpen(true);
                    }}
                  >
                    New Service
                  </Button>
                  <Button
                    component={Link}
                    href="/admin/schedules"
                    variant="subtle"
                    size="xs"
                  >
                    Manage All
                  </Button>
                </Group>
              </Group>

              {upcomingServices.length > 0 ? (
                <Stack gap="sm">
                  {upcomingServices.slice(0, 5).map((svc) => (
                    <Card key={svc.id} withBorder padding="sm" radius="md" bg="slate.0">
                      <Group justify="space-between" mb={6} wrap="wrap">
                        <div>
                          <Group gap="xs">
                            <Text fw={700} size="sm">
                              {svc.title}
                            </Text>
                            <Badge
                              size="xs"
                              color={
                                svc.status === ServiceStatus.COMPLETED
                                  ? 'green'
                                  : svc.status === ServiceStatus.CANCELLED
                                    ? 'red'
                                    : 'indigo'
                              }
                              variant="light"
                            >
                              {svc.status}
                            </Badge>
                          </Group>
                          <Text size="xs" c="dimmed">
                            {new Date(svc.serviceDate).toLocaleDateString()} •{' '}
                            <strong>
                              {svc.startTime} – {svc.endTime}
                            </strong>{' '}
                            • {svc.location}
                          </Text>
                        </div>

                        <Group gap={4}>
                          <Button
                            component={Link}
                            href={`/admin/schedules/${svc.id}`}
                            size="compact-xs"
                            variant="light"
                            leftSection={<IconPrinter size={12} />}
                          >
                            Print
                          </Button>
                          <Button
                            size="compact-xs"
                            variant="outline"
                            leftSection={<IconDownload size={12} />}
                            onClick={() =>
                              downloadPdfFile(
                                `/church-services/${svc.id}/pdf`,
                                `service-schedule-${svc.serviceDate}.pdf`,
                              )
                            }
                          >
                            PDF
                          </Button>
                          <ActionIcon
                            size="sm"
                            variant="subtle"
                            title="Edit Service & Tasks"
                            onClick={() => {
                              setEditingService(svc);
                              setScheduleModalOpen(true);
                            }}
                          >
                            <IconEdit size={14} />
                          </ActionIcon>
                        </Group>
                      </Group>

                      {svc.tasks && svc.tasks.length > 0 && (
                        <Table withTableBorder bg="white" fz="xs">
                          <Table.Thead>
                            <Table.Tr>
                              <Table.Th>Time</Table.Th>
                              <Table.Th>Task Assigned</Table.Th>
                              <Table.Th>Assigned To</Table.Th>
                            </Table.Tr>
                          </Table.Thead>
                          <Table.Tbody>
                            {svc.tasks.map((t) => (
                              <Table.Tr key={t.id}>
                                <Table.Td className="font-mono">
                                  {t.startTime && t.endTime
                                    ? `${t.startTime}–${t.endTime}`
                                    : t.startTime || '—'}
                                </Table.Td>
                                <Table.Td fw={600}>{t.taskName}</Table.Td>
                                <Table.Td>{t.assignedTo}</Table.Td>
                              </Table.Tr>
                            ))}
                          </Table.Tbody>
                        </Table>
                      )}
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  No church services scheduled yet. Click &ldquo;Schedule Church
                  Service&rdquo; to add one with assigned tasks.
                </Text>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group justify="space-between" mb="md">
                <Title order={4}>Assigned Visit Plans</Title>
                <Button
                  component={Link}
                  href="/admin/schedules"
                  variant="subtle"
                  size="xs"
                >
                  View All
                </Button>
              </Group>

              {plannedVisits.length > 0 ? (
                <Stack gap="xs">
                  {plannedVisits.slice(0, 6).map((v) => (
                    <Card key={v.id} withBorder padding="sm" radius="md">
                      <Group justify="space-between" mb={4} wrap="nowrap">
                        <div className="min-w-0">
                          <Text fw={600} size="sm" truncate>
                            Visit:{' '}
                            {v.christian
                              ? `${v.christian.firstName} ${v.christian.lastName}`
                              : 'Christian'}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {new Date(v.visitDate).toLocaleString()} •{' '}
                            {v.visitType.replace(/_/g, ' ')}
                          </Text>
                        </div>
                        <Group gap={4} wrap="nowrap">
                          <Badge
                            size="xs"
                            color={
                              v.status === VisitStatus.COMPLETED
                                ? 'green'
                                : v.status === VisitStatus.CANCELLED
                                  ? 'red'
                                  : 'blue'
                            }
                            variant="light"
                          >
                            {v.status}
                          </Badge>
                          {v.status === VisitStatus.PLANNED && (
                            <>
                              <ActionIcon
                                size="xs"
                                color="green"
                                variant="light"
                                title="Mark Completed"
                                onClick={() =>
                                  updateVisitStatus.mutate({
                                    visitId: v.id,
                                    status: VisitStatus.COMPLETED,
                                  })
                                }
                              >
                                <IconCheck size={12} />
                              </ActionIcon>
                              <ActionIcon
                                size="xs"
                                color="red"
                                variant="light"
                                title="Cancel Visit"
                                onClick={() =>
                                  updateVisitStatus.mutate({
                                    visitId: v.id,
                                    status: VisitStatus.CANCELLED,
                                  })
                                }
                              >
                                <IconX size={12} />
                              </ActionIcon>
                            </>
                          )}
                        </Group>
                      </Group>
                      <Text size="xs">
                        <strong>Assigned Visitor:</strong>{' '}
                        {v.assignedVisitorName}
                        {v.assignedVisitorPhone
                          ? ` (${v.assignedVisitorPhone})`
                          : ''}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {v.purpose}
                        {v.location ? ` • ${v.location}` : ''}
                      </Text>
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  No pastoral visit plans assigned yet. Schedule visits from the
                  Christians Management dropdown.
                </Text>
              )}
            </Card>
          </Grid.Col>
        </Grid>

        {/* Pending Registration & Certificate Approvals */}
        <Grid className="no-print">
          <Grid.Col span={{ base: 12, lg: 6 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group justify="space-between" mb="md">
                <Title order={4}>Pending Certificate Applications</Title>
                <Badge color="amber" variant="light">
                  {pendingCertificates?.length ?? 0} Pending
                </Badge>
              </Group>

              {pendingCertificates && pendingCertificates.length > 0 ? (
                <Stack gap="xs">
                  {pendingCertificates.map((cert) => (
                    <Group
                      key={cert.id}
                      justify="space-between"
                      className="rounded-md border border-slate-200 p-3"
                    >
                      <div>
                        <Text fw={600} size="sm">
                          {cert.christian
                            ? `${cert.christian.firstName} ${cert.christian.lastName}`
                            : 'Christian'}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {cert.christian?.phoneNumber} • Applied{' '}
                          {cert.appliedAt
                            ? new Date(cert.appliedAt).toLocaleDateString()
                            : new Date(cert.createdAt).toLocaleDateString()}
                        </Text>
                      </div>
                      <Group gap="xs">
                        <Button
                          size="xs"
                          color="green"
                          loading={approveCertMutation.isPending}
                          onClick={() => approveCertMutation.mutate(cert.id)}
                        >
                          Approve &amp; Issue
                        </Button>
                        <Button
                          size="xs"
                          color="red"
                          variant="subtle"
                          loading={rejectCertMutation.isPending}
                          onClick={() => rejectCertMutation.mutate(cert.id)}
                        >
                          Decline
                        </Button>
                      </Group>
                    </Group>
                  ))}
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  No pending certificate applications at the moment.
                </Text>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 6 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group justify="space-between" mb="md">
                <Title order={4}>Pending Registration Approvals</Title>
                <Button
                  component={Link}
                  href={`/admin/christians?status=${ProfileStatus.PENDING}`}
                  variant="subtle"
                  size="xs"
                >
                  View All Pending
                </Button>
              </Group>

              {pendingData && pendingData.items.length > 0 ? (
                <Stack gap="xs">
                  {pendingData.items.map((c) => (
                    <Group
                      key={c.id}
                      justify="space-between"
                      className="rounded-md border border-slate-200 p-3"
                    >
                      <div>
                        <Text fw={600} size="sm">
                          {c.firstName} {c.lastName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {c.phoneNumber}
                          {c.email ? ` • ${c.email}` : ''} •{' '}
                          {c.homecell?.name || 'No homecell'}
                        </Text>
                      </div>
                      <Group>
                        <Badge color="yellow" variant="light">
                          PENDING
                        </Badge>
                        <Button
                          component={Link}
                          href={`/admin/christians/${c.id}`}
                          size="xs"
                          variant="light"
                        >
                          Review
                        </Button>
                      </Group>
                    </Group>
                  ))}
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  No pending registrations at the moment.
                </Text>
              )}
            </Card>
          </Grid.Col>
        </Grid>

        {/* Print-only Schedules Sheet when clicking Print Schedules on Dashboard */}
        <div className="schedule-print-sheet hidden print:block">
          <div className="border-2 border-[#1e3a5f] p-6">
            <h1 className="mb-4 text-center font-serif text-xl font-bold uppercase text-[#1e3a5f]">
              ANGLICAN CHURCH OF RWANDA REMERA PARISH — SCHEDULES &amp; VISIT PLANS
            </h1>

            <h2 className="mb-2 text-base font-bold text-slate-900">
              Church Service Schedules &amp; Assigned Tasks
            </h2>
            {upcomingServices.map((svc) => (
              <div key={svc.id} className="mb-3 border border-slate-300 p-3">
                <p className="text-sm font-bold">
                  {svc.title} — {new Date(svc.serviceDate).toLocaleDateString()}{' '}
                  ({svc.startTime}–{svc.endTime}) • {svc.location} [{svc.status}]
                </p>
                {svc.tasks && svc.tasks.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 text-xs">
                    {svc.tasks.map((t) => (
                      <li key={t.id}>
                        {t.startTime && t.endTime
                          ? `${t.startTime}–${t.endTime}: `
                          : ''}
                        <strong>{t.taskName}</strong> — {t.assignedTo}
                        {t.notes ? ` (${t.notes})` : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <h2 className="mb-2 mt-5 text-base font-bold text-slate-900">
              Assigned Pastoral Visit Plans
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1 text-left">
                    Date &amp; Time
                  </th>
                  <th className="border border-slate-300 p-1 text-left">
                    Christian
                  </th>
                  <th className="border border-slate-300 p-1 text-left">
                    Assigned Visitor
                  </th>
                  <th className="border border-slate-300 p-1 text-left">
                    Purpose
                  </th>
                  <th className="border border-slate-300 p-1 text-left">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {plannedVisits.map((v) => (
                  <tr key={v.id}>
                    <td className="border border-slate-300 p-1">
                      {new Date(v.visitDate).toLocaleString()}
                    </td>
                    <td className="border border-slate-300 p-1">
                      {v.christian
                        ? `${v.christian.firstName} ${v.christian.lastName}`
                        : '-'}
                    </td>
                    <td className="border border-slate-300 p-1">
                      {v.assignedVisitorName}
                    </td>
                    <td className="border border-slate-300 p-1">{v.purpose}</td>
                    <td className="border border-slate-300 p-1">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ServiceScheduleModal
          opened={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          editingService={editingService}
        />
      </Stack>
    </AppShellLayout>
  );
}
