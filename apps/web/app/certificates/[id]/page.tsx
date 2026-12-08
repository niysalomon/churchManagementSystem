'use client';

import {
  Badge,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconBuildingChurch,
  IconDownload,
  IconPrinter,
  IconRefresh,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch, downloadPdfFile } from '@/services/api';
import { ChristianCertificate, Gender } from '@/types';

export default function CertificatePreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [reissueOpened, { open: openReissue, close: closeReissue }] =
    useDisclosure(false);
  const [reissueReason, setReissueReason] = useState('');

  const { data: cert, isLoading } = useQuery({
    queryKey: ['certificate', id],
    queryFn: () => apiFetch<ChristianCertificate>(`/certificates/${id}`),
    enabled: !!id,
  });

  const reissueMutation = useMutation({
    mutationFn: () =>
      apiFetch<ChristianCertificate>(`/certificates/${id}/reissue`, {
        method: 'POST',
        body: JSON.stringify({ reason: reissueReason }),
      }),
    onSuccess: (newCert) => {
      notifications.show({
        title: 'Certificate Reissued',
        message: `New certificate ${newCert.certificateNumber} issued.`,
        color: 'green',
      });
      closeReissue();
      router.replace(`/certificates/${newCert.id}`);
    },
    onError: (err) => {
      notifications.show({
        title: 'Reissue Failed',
        message: err instanceof Error ? err.message : 'Unable to reissue',
        color: 'red',
      });
    },
  });

  const handlePrint = async () => {
    try {
      await apiFetch(`/certificates/${id}/reprint`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['certificate', id] });
    } catch {
      // still allow print
    }
    window.print();
  };

  if (isLoading || !cert || !cert.christian || !cert.churchSettings) {
    return (
      <AppShellLayout requireAdmin>
        <Text c="dimmed">Loading certificate...</Text>
      </AppShellLayout>
    );
  }

  const { christian, churchSettings } = cert;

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
                <Title order={3}>Certificate Preview</Title>
                <Badge variant="light" color="indigo">
                  {cert.certificateStatus}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed">
                Serial: {cert.certificateNumber} • Reprints: {cert.reprintCount}
              </Text>
            </div>
          </Group>

          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={handlePrint}
            >
              {cert.reprintCount > 0 ? 'Reprint Certificate' : 'Print Certificate'}
            </Button>
            <Button
              leftSection={<IconDownload size={16} />}
              onClick={() =>
                downloadPdfFile(
                  `/certificates/${cert.id}/pdf`,
                  `${cert.certificateNumber}.pdf`,
                )
              }
            >
              Download PDF
            </Button>
            {isAdmin && cert.certificateStatus !== 'REVOKED' && (
              <Button
                color="amber"
                variant="light"
                leftSection={<IconRefresh size={16} />}
                onClick={openReissue}
              >
                Reissue
              </Button>
            )}
          </Group>
        </Group>

        {/* A4 Portrait Certificate Sheet */}
        <div className="certificate-print-sheet mx-auto w-full max-w-[794px] bg-white p-6 shadow-md sm:p-10">
          <div className="relative flex min-h-[1040px] flex-col justify-between border-4 border-[#1e3a5f] p-2">
            <div className="flex flex-1 flex-col justify-between border border-[#c59b27] px-8 py-10">
              {/* Top Church Header */}
              <div className="text-center">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c59b27] bg-slate-50">
                  {churchSettings.churchLogoUrl ? (
                    <img
                      src={churchSettings.churchLogoUrl}
                      alt={churchSettings.churchName}
                      className="h-12 w-12 object-contain"
                    />
                  ) : (
                    <IconBuildingChurch size={34} className="text-[#1e3a5f]" />
                  )}
                </div>
                <h1 className="font-serif text-2xl font-bold uppercase tracking-wide text-[#1e3a5f]">
                  {churchSettings.churchName}
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                  {churchSettings.churchAddress}
                </p>
                <p className="text-xs text-slate-600">
                  {churchSettings.churchContactInfo}
                </p>
                <div className="mx-auto my-5 h-0.5 w-3/4 bg-[#c59b27]" />
                <h2 className="font-serif text-xl font-bold tracking-widest text-[#1e3a5f]">
                  CHRISTIAN REGISTRATION CERTIFICATE
                </h2>
              </div>

              {/* Main Recipient Content */}
              <div className="my-6 text-center">
                <p className="text-sm italic text-slate-600">
                  This is to officially certify that
                </p>
                <p className="mt-3 font-serif text-3xl font-bold text-slate-900 underline decoration-[#c59b27] decoration-2 underline-offset-8">
                  {christian.firstName} {christian.lastName}
                </p>
                <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-700">
                  is a duly registered member in good standing and fellowship
                  with {churchSettings.churchName}.
                </p>

                {/* Structured Details Table & Member Portrait */}
                <div className="mx-auto mt-8 max-w-xl rounded-lg border border-slate-300 bg-slate-50/70 p-6 text-left">
                  <div className="flex flex-col-reverse items-center gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                      <span className="font-semibold text-slate-600">
                        Registration Number:
                      </span>
                      <span className="font-medium text-slate-900">
                        {christian.registrationNumber}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Certificate Serial No.:
                      </span>
                      <span className="font-mono font-semibold text-[#1e3a5f]">
                        {cert.certificateNumber}
                      </span>

                      <span className="font-semibold text-slate-600">Gender:</span>
                      <span className="text-slate-900">
                        {christian.gender === Gender.MALE ? 'Male' : 'Female'}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Assigned Homecell:
                      </span>
                      <span className="text-slate-900">
                        {christian.homecell?.name || 'Unassigned'}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Registration Date:
                      </span>
                      <span className="text-slate-900">
                        {new Date(christian.createdAt).toLocaleDateString(
                          'en-US',
                          { year: 'numeric', month: 'long', day: 'numeric' },
                        )}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Certificate Issue Date:
                      </span>
                      <span className="text-slate-900">
                        {cert.issueDate
                          ? new Date(cert.issueDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '—'}
                      </span>
                    </div>

                    {christian.profilePictureUrl && (
                      <div className="shrink-0 rounded-md border-2 border-[#c59b27] bg-white p-1 shadow-sm">
                        <img
                          src={christian.profilePictureUrl}
                          alt={`${christian.firstName} ${christian.lastName}`}
                          className="h-28 w-24 rounded-sm object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Signatures & Official Stamp */}
              <div>
                <div className="mt-8 flex items-end justify-between px-4">
                  <div className="w-56 text-center">
                    <div className="mb-2 h-12 border-b border-slate-700" />
                    <p className="text-sm font-bold text-slate-900">
                      {churchSettings.authorizedLeaderName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {churchSettings.authorizedLeaderPosition}
                    </p>
                  </div>

                  <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-dashed border-slate-400 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <span>Official</span>
                    <span>Church</span>
                    <span>Stamp</span>
                  </div>
                </div>

                {churchSettings.certificateFooterText && (
                  <p className="mt-8 text-center text-xs italic text-slate-500">
                    {churchSettings.certificateFooterText}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <Modal
          opened={reissueOpened}
          onClose={closeReissue}
          title="Reissue Certificate"
        >
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              Reissuing will revoke the current certificate (
              {cert.certificateNumber}) while preserving its history, and issue a
              new certificate number.
            </Text>
            <Textarea
              label="Reason for Reissue"
              placeholder="e.g. Lost original certificate / Name correction"
              value={reissueReason}
              onChange={(e) => setReissueReason(e.currentTarget.value)}
            />
            <Group justify="flex-end">
              <Button variant="subtle" onClick={closeReissue}>
                Cancel
              </Button>
              <Button
                color="amber"
                loading={reissueMutation.isPending}
                onClick={() => reissueMutation.mutate()}
              >
                Confirm Reissue
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}

