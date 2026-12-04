'use client';

import { Badge, Button, Group, Stack, Table, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconBuildingChurch,
  IconDownload,
  IconPrinter,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { apiFetch, downloadPdfFile } from '@/services/api';
import { ChurchService } from '@/types';

export default function ServiceSchedulePrintPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: service, isLoading } = useQuery({
    queryKey: ['church-service', id],
    queryFn: () => apiFetch<ChurchService>(`/church-services/${id}`),
    enabled: !!id,
  });

  if (isLoading || !service) {
    return (
      <AppShellLayout requireAdmin>
        <Text c="dimmed">Loading service schedule...</Text>
      </AppShellLayout>
    );
  }

  const sortedTasks = [...(service.tasks || [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const churchName =
    service.churchSettings?.churchName ||
    'ANGLICAN CHURCH OF RWANDA REMERA PARISH';
  const churchAddress =
    service.churchSettings?.churchAddress ||
    'KG 11 Ave, Remera, Kigali, Rwanda';
  const churchContact =
    service.churchSettings?.churchContactInfo || '';

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="md">
        <Group justify="space-between" className="no-print">
          <Group>
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => router.back()}
            >
              Back
            </Button>
            <div>
              <Group gap="xs">
                <Title order={3}>Service Schedule Preview</Title>
                <Badge variant="light">{service.status}</Badge>
              </Group>
              <Text size="xs" c="dimmed">
                {service.title} • {service.startTime} – {service.endTime}
              </Text>
            </div>
          </Group>

          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={() => window.print()}
            >
              Print Schedule
            </Button>
            <Button
              leftSection={<IconDownload size={16} />}
              onClick={() =>
                downloadPdfFile(
                  `/church-services/${service.id}/pdf`,
                  `service-schedule-${service.serviceDate}.pdf`,
                )
              }
            >
              Download PDF
            </Button>
          </Group>
        </Group>

        {/* A4 Printable Sheet */}
        <div className="certificate-print-sheet mx-auto w-full max-w-[794px] bg-white p-8 shadow-md">
          <div className="border-2 border-[#1e3a5f] p-6">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-[#c59b27] bg-slate-50">
                {service.churchSettings?.churchLogoUrl ? (
                  <img
                    src={service.churchSettings.churchLogoUrl}
                    alt={churchName}
                    className="h-10 w-10 object-contain"
                  />
                ) : (
                  <IconBuildingChurch size={28} className="text-[#1e3a5f]" />
                )}
              </div>
              <h1 className="font-serif text-xl font-bold uppercase text-[#1e3a5f]">
                {churchName}
              </h1>
              <p className="text-xs text-slate-600">{churchAddress}</p>
              {churchContact && (
                <p className="text-xs text-slate-600">{churchContact}</p>
              )}
              <div className="my-4 h-0.5 bg-[#c59b27]" />
              <h2 className="text-lg font-bold uppercase tracking-wide text-slate-900">
                CHURCH SERVICE SCHEDULE &amp; TASK ASSIGNMENTS
              </h2>
            </div>

            <div className="mt-5 rounded-md border border-slate-300 bg-slate-50 p-4 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold text-slate-600">Service: </span>
                  <span className="font-bold text-slate-900">{service.title}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-600">Date: </span>
                  <span>
                    {new Date(service.serviceDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-600">Time: </span>
                  <span className="font-semibold text-[#1e3a5f]">
                    {service.startTime} – {service.endTime}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-600">Venue: </span>
                  <span>{service.location}</span>
                </div>
              </div>
              {service.description && (
                <div className="mt-2 border-t border-slate-200 pt-2 text-xs text-slate-700">
                  <strong>Theme / Notes:</strong> {service.description}
                </div>
              )}
            </div>

            <div className="mt-6">
              <Table withTableBorder withColumnBorders striped>
                <Table.Thead>
                  <Table.Tr className="bg-[#1e3a5f] text-white">
                    <Table.Th className="text-white">#</Table.Th>
                    <Table.Th className="text-white">Time Slot</Table.Th>
                    <Table.Th className="text-white">Task / Activity</Table.Th>
                    <Table.Th className="text-white">Assigned To</Table.Th>
                    <Table.Th className="text-white">Notes</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {sortedTasks.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={5} ta="center">
                        No tasks assigned to this service yet.
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    sortedTasks.map((t, idx) => (
                      <Table.Tr key={t.id}>
                        <Table.Td>{idx + 1}</Table.Td>
                        <Table.Td className="whitespace-nowrap font-mono text-xs">
                          {t.startTime && t.endTime
                            ? `${t.startTime} – ${t.endTime}`
                            : t.startTime || '—'}
                        </Table.Td>
                        <Table.Td className="font-semibold">{t.taskName}</Table.Td>
                        <Table.Td>{t.assignedTo}</Table.Td>
                        <Table.Td className="text-xs text-slate-600">
                          {t.notes || '—'}
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </div>

            <div className="mt-10 flex justify-end px-4 text-xs text-slate-600">
              <div>
                {service.churchSettings?.authorizedLeaderName} —{' '}
                {service.churchSettings?.authorizedLeaderPosition}
              </div>
            </div>
          </div>
        </div>
      </Stack>
    </AppShellLayout>
  );
}

