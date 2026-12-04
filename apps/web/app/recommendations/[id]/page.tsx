'use client';

import { Badge, Button, Group, Stack, Text, Title } from '@mantine/core';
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
import { ChristianRecommendation } from '@/types';

export default function RecommendationPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: rec, isLoading } = useQuery({
    queryKey: ['recommendation', id],
    queryFn: () =>
      apiFetch<ChristianRecommendation>(`/certificates/recommendations/${id}`),
    enabled: !!id,
  });

  if (isLoading || !rec || !rec.christian || !rec.churchSettings) {
    return (
      <AppShellLayout>
        <Text c="dimmed">Loading recommendation letter...</Text>
      </AppShellLayout>
    );
  }

  const { christian, churchSettings } = rec;

  return (
    <AppShellLayout>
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
                <Title order={3}>Christian Recommendation Preview</Title>
                <Badge color="indigo" variant="light">
                  {rec.status}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed">
                Ref: {rec.recommendationNumber}
              </Text>
            </div>
          </Group>

          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={() => window.print()}
            >
              Print Letter
            </Button>
            <Button
              leftSection={<IconDownload size={16} />}
              onClick={() =>
                downloadPdfFile(
                  `/certificates/recommendations/${rec.id}/pdf`,
                  `${rec.recommendationNumber}.pdf`,
                )
              }
            >
              Download PDF
            </Button>
          </Group>
        </Group>

        <div className="certificate-print-sheet mx-auto w-full max-w-[794px] bg-white p-6 shadow-md sm:p-10">
          <div className="flex min-h-[1040px] flex-col justify-between border-4 border-[#1e3a5f] p-2">
            <div className="flex flex-1 flex-col justify-between border border-[#c59b27] px-8 py-10">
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
                <h1 className="font-serif text-xl font-bold uppercase tracking-wide text-[#1e3a5f]">
                  {churchSettings.churchName}
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                  {churchSettings.churchAddress}
                </p>
                <p className="text-xs text-slate-600">
                  {churchSettings.churchContactInfo}
                </p>
                <div className="mx-auto my-5 h-0.5 w-3/4 bg-[#c59b27]" />
                <h2 className="font-serif text-xl font-bold tracking-wider text-[#1e3a5f]">
                  CHRISTIAN RECOMMENDATION LETTER
                </h2>
              </div>

              <div className="my-6 flex-1 space-y-5 text-sm text-slate-800">
                <div className="flex justify-between font-semibold text-slate-600">
                  <span>Reference No: {rec.recommendationNumber}</span>
                  <span>
                    Issue Date:{' '}
                    {new Date(rec.issueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <p className="font-bold text-slate-900">
                    To: {rec.recipientName}
                  </p>
                  <p className="mt-2 font-bold text-[#1e3a5f]">
                    Subject: Recommendation for {christian.firstName}{' '}
                    {christian.lastName} ({rec.purpose})
                  </p>
                </div>

                <p className="whitespace-pre-line text-justify leading-relaxed">
                  {rec.content}
                </p>

                <div className="rounded-lg border border-slate-300 bg-slate-50/70 p-5">
                  <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="grid flex-1 grid-cols-2 gap-y-2 text-xs sm:text-sm">
                      <span className="font-semibold text-slate-600">
                        Member Registration No.:
                      </span>
                      <span className="font-medium text-slate-900">
                        {christian.registrationNumber}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Assigned Homecell:
                      </span>
                      <span className="text-slate-900">
                        {christian.homecell?.name || 'Unassigned'}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Valid Until:
                      </span>
                      <span className="text-slate-900">
                        {rec.validUntil
                          ? new Date(rec.validUntil).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                          : 'No fixed expiration'}
                      </span>
                    </div>

                    {christian.profilePictureUrl && (
                      <div className="shrink-0 rounded-md border-2 border-[#c59b27] bg-white p-1 shadow-sm">
                        <img
                          src={christian.profilePictureUrl}
                          alt={`${christian.firstName} ${christian.lastName}`}
                          className="h-24 w-20 rounded-sm object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="mt-6 flex items-end justify-between px-4">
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
                  <p className="mt-6 text-center text-xs italic text-slate-500">
                    {churchSettings.certificateFooterText}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Stack>
    </AppShellLayout>
  );
}

