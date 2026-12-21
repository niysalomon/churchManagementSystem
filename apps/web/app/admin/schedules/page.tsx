'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Stack,
  Table,
  Tabs,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconCalendarEvent,
  IconCheck,
  IconDownload,
  IconEdit,
  IconHistory,
  IconPlus,
  IconPrinter,
  IconTrash,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { ServiceScheduleModal } from '@/components/ServiceScheduleModal';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  ChristianVisit,
  ChurchService,
  ServiceStatus,
  VisitStatus,
} from '@/types';

function toLocalDateKey(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AdminSchedulesPage() {
  const queryClient = useQueryClient();
  const [modalOpened, setModalOpened] = useState(false);
  const [editingService, setEditingService] = useState<ChurchService | null>(
    null,
  );

  const { data: services, isLoading: loadingServices } = useQuery({
    queryKey: ['church-services'],
    queryFn: () => apiFetch<ChurchService[]>('/church-services'),
  });

  const { data: visits, isLoading: loadingVisits } = useQuery({
    queryKey: ['all-visits'],
    queryFn: () => apiFetch<ChristianVisit[]>('/christians/visits/all'),
  });

  const updateServiceStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ServiceStatus }) =>
      apiFetch(`/church-services/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['church-services'] });
    },
  });

  const deleteService = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/church-services/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({
        title: 'Deleted',
        message: 'Service schedule removed.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['church-services'] });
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

  const handleCreateNew = () => {
    setEditingService(null);
    setModalOpened(true);
  };

  const handleEdit = (svc: ChurchService) => {
    setEditingService(svc);
    setModalOpened(true);
  };

  const todayKey = toLocalDateKey(new Date());
  const todayServices = (services || []).filter(
    (svc) => toLocalDateKey(svc.createdAt) === todayKey,
  );
  const historyServices = (services || [])
    .filter((svc) => toLocalDateKey(svc.createdAt) !== todayKey)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const renderServiceCard = (svc: ChurchService, isHistory = false) => (
    <Card key={svc.id} withBorder padding="lg" radius="md">
      <Group justify="space-between" mb="sm" wrap="wrap">
        <div>
          <Group gap="xs">
            <Title order={4}>{svc.title}</Title>
            <Badge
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
            {isHistory && (
              <Badge color="gray" variant="outline" size="xs">
                History • Created {toLocalDateKey(svc.createdAt)}
              </Badge>
            )}
          </Group>
          <Text size="sm" c="dimmed">
            {new Date(svc.serviceDate).toLocaleDateString('en-US', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}{' '}
            •{' '}
            <strong>
              {svc.startTime} – {svc.endTime}
            </strong>{' '}
            • {svc.location}
          </Text>
        </div>

        <Group gap="xs">
          <Button
            component={Link}
            href={`/admin/schedules/${svc.id}`}
            size="xs"
            variant="light"
            leftSection={<IconPrinter size={14} />}
          >
            Preview &amp; Print
          </Button>
          <Button
            size="xs"
            variant="outline"
            leftSection={<IconDownload size={14} />}
            onClick={() =>
              downloadPdfFile(
                `/church-services/${svc.id}/pdf`,
                `service-schedule-${svc.serviceDate}.pdf`,
              )
            }
          >
            PDF
          </Button>
          {!isHistory && (
            <>
              <ActionIcon
                variant="subtle"
                title="Edit Service & Tasks"
                onClick={() => handleEdit(svc)}
              >
                <IconEdit size={16} />
              </ActionIcon>
              {svc.status === ServiceStatus.SCHEDULED && (
                <ActionIcon
                  color="green"
                  variant="subtle"
                  title="Mark Completed"
                  onClick={() =>
                    updateServiceStatus.mutate({
                      id: svc.id,
                      status: ServiceStatus.COMPLETED,
                    })
                  }
                >
                  <IconCheck size={16} />
                </ActionIcon>
              )}
            </>
          )}
          <ActionIcon
            color="red"
            variant="subtle"
            title="Delete Service"
            onClick={() => deleteService.mutate(svc.id)}
          >
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      </Group>

      {svc.tasks && svc.tasks.length > 0 && (
        <Table withTableBorder striped mt="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Time Slot</Table.Th>
              <Table.Th>Task Assigned</Table.Th>
              <Table.Th>Assigned To</Table.Th>
              <Table.Th>Notes</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {svc.tasks.map((t) => (
              <Table.Tr key={t.id}>
                <Table.Td className="font-mono text-xs">
                  {t.startTime && t.endTime
                    ? `${t.startTime} – ${t.endTime}`
                    : t.startTime || '—'}
                </Table.Td>
                <Table.Td fw={600}>{t.taskName}</Table.Td>
                <Table.Td>{t.assignedTo}</Table.Td>
                <Table.Td c="dimmed">{t.notes || '—'}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Card>
  );

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between" className="no-print" wrap="wrap">
          <div>
            <Title order={2}>Liturgy Schedules &amp; Assigned Visit Plans</Title>
            <Text size="sm" c="dimmed">
              Schedule church services with starting/ending times and dynamic
              task assignments, manage assigned pastoral visits, and print.
            </Text>
          </div>
          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={() => window.print()}
            >
              Print All Schedules
            </Button>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={handleCreateNew}
            >
              Schedule Church Service
            </Button>
          </Group>
        </Group>

        <Tabs defaultValue="services" className="no-print">
          <Tabs.List>
            <Tabs.Tab
              value="services"
              leftSection={<IconCalendarEvent size={16} />}
            >
              Today&apos;s Liturgy ({todayServices.length})
            </Tabs.Tab>
            <Tabs.Tab value="history" leftSection={<IconHistory size={16} />}>
              Liturgy History ({historyServices.length})
            </Tabs.Tab>
            <Tabs.Tab value="visits" leftSection={<IconUsersGroup size={16} />}>
              Assigned Visit Plans ({visits?.length ?? 0})
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="services" pt="md">
            <Stack gap="md">
              {loadingServices ? (
                <Text c="dimmed">Loading church service schedules...</Text>
              ) : todayServices.length === 0 ? (
                <Card withBorder padding="xl" radius="md">
                  <Text c="dimmed" ta="center">
                    No liturgy schedules created today. Schedules are displayed
                    here on the day they are created and move to Liturgy History
                    afterward.
                  </Text>
                </Card>
              ) : (
                todayServices.map((svc) => renderServiceCard(svc, false))
              )}
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="history" pt="md">
            <Stack gap="md">
              {loadingServices ? (
                <Text c="dimmed">Loading liturgy history...</Text>
              ) : historyServices.length === 0 ? (
                <Card withBorder padding="xl" radius="md">
                  <Text c="dimmed" ta="center">
                    No past liturgy schedules in history yet.
                  </Text>
                </Card>
              ) : (
                historyServices.map((svc) => renderServiceCard(svc, true))
              )}
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="visits" pt="md">
            <Card withBorder padding={0} radius="md" className="overflow-x-auto">
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Visit Date &amp; Time</Table.Th>
                    <Table.Th>Christian to Visit</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Assigned Visitor</Table.Th>
                    <Table.Th>Location &amp; Purpose</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {loadingVisits ? (
                    <Table.Tr>
                      <Table.Td colSpan={7} ta="center" py="md">
                        Loading assigned visit plans...
                      </Table.Td>
                    </Table.Tr>
                  ) : !visits || visits.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={7} ta="center" py="md" c="dimmed">
                        No visit plans scheduled yet.
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    visits.map((v) => (
                      <Table.Tr key={v.id}>
                        <Table.Td className="whitespace-nowrap text-xs">
                          {new Date(v.visitDate).toLocaleString()}
                        </Table.Td>
                        <Table.Td>
                          <Text fw={600} size="sm">
                            {v.christian
                              ? `${v.christian.firstName} ${v.christian.lastName}`
                              : 'Christian'}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {v.christian?.phoneNumber}{' '}
                            {v.christian?.homecell
                              ? `• ${v.christian.homecell.name}`
                              : ''}
                          </Text>
                        </Table.Td>
                        <Table.Td className="text-xs">
                          {v.visitType.replace(/_/g, ' ')}
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {v.assignedVisitorName}
                          </Text>
                          {v.assignedVisitorPhone && (
                            <Text size="xs" c="dimmed">
                              {v.assignedVisitorPhone}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{v.purpose}</Text>
                          {v.location && (
                            <Text size="xs" c="dimmed">
                              {v.location}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Badge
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
                        </Table.Td>
                        <Table.Td ta="right">
                          {v.status === VisitStatus.PLANNED && (
                            <Group justify="flex-end" gap={4}>
                              <ActionIcon
                                color="green"
                                variant="light"
                                size="sm"
                                title="Mark Completed"
                                onClick={() =>
                                  updateVisitStatus.mutate({
                                    visitId: v.id,
                                    status: VisitStatus.COMPLETED,
                                  })
                                }
                              >
                                <IconCheck size={14} />
                              </ActionIcon>
                              <ActionIcon
                                color="red"
                                variant="light"
                                size="sm"
                                title="Cancel Visit"
                                onClick={() =>
                                  updateVisitStatus.mutate({
                                    visitId: v.id,
                                    status: VisitStatus.CANCELLED,
                                  })
                                }
                              >
                                <IconX size={14} />
                              </ActionIcon>
                            </Group>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </Card>
          </Tabs.Panel>
        </Tabs>

        {/* Print-only Combined Schedules Sheet */}
        <div className="schedule-print-sheet hidden print:block">
          <div className="border-2 border-[#1e3a5f] p-6">
            <h1 className="mb-4 text-center font-serif text-xl font-bold uppercase text-[#1e3a5f]">
              ANGLICAN CHURCH OF RWANDA REMERA PARISH — MASTER SCHEDULES
            </h1>

            <h2 className="mb-2 text-base font-bold text-slate-900">
              1. Today&apos;s Scheduled Church Services &amp; Assigned Tasks
            </h2>
            {todayServices.map((svc) => (
              <div key={svc.id} className="mb-4 border border-slate-300 p-3">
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

            <h2 className="mb-2 mt-6 text-base font-bold text-slate-900">
              2. Assigned Pastoral Visit Plans
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1 text-left">Date</th>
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
                {(visits || []).map((v) => (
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
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          editingService={editingService}
        />
      </Stack>
    </AppShellLayout>
  );
}

