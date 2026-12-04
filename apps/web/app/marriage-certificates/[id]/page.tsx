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
import { MarriageCertificate } from '@/types';

export default function MarriageCertificatePreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: cert, isLoading } = useQuery({
    queryKey: ['marriage-certificate', id],
    queryFn: () =>
      apiFetch<MarriageCertificate>(`/certificates/marriage/${id}`),
    enabled: !!id,
  });

  if (isLoading || !cert || !cert.christian || !cert.churchSettings) {
    return (
      <AppShellLayout>
        <Text c="dimmed">Loading marriage certificate...</Text>
      </AppShellLayout>
    );
  }

  const { christian, churchSettings } = cert;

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
                <Title order={3}>Marriage Certificate Preview</Title>
                <Badge color="pink" variant="light">
                  {cert.status}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed">
                Serial: {cert.certificateNumber}
              </Text>
            </div>
          </Group>

          <Group>
            <Button
              variant="outline"
              leftSection={<IconPrinter size={16} />}
              onClick={() => window.print()}
            >
              Print Certificate
            </Button>
            <Button
              leftSection={<IconDownload size={16} />}
              onClick={() =>
                downloadPdfFile(
                  `/certificates/marriage/${cert.id}/pdf`,
                  `${cert.certificateNumber}.pdf`,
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
                <h2 className="font-serif text-xl font-bold tracking-widest text-[#1e3a5f]">
                  CERTIFICATE OF HOLY MATRIMONY
                </h2>
              </div>

              <div className="my-6 text-center">
                <p className="text-sm italic text-slate-600">
                  This is to officially certify that in the presence of God and
                  witnesses
                </p>
                <p className="mt-4 font-serif text-2xl font-bold text-slate-900">
                  {christian.firstName} {christian.lastName}
                </p>
                <p className="my-1 font-serif text-lg italic text-[#c59b27]">
                  &amp;
                </p>
                <p className="font-serif text-2xl font-bold text-slate-900">
                  {cert.spouseFullName}
                </p>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-700">
                  were united in Holy Matrimony according to the rites and
                  liturgy of the Anglican Church.
                </p>

                <div className="mx-auto mt-7 max-w-xl rounded-lg border border-slate-300 bg-slate-50/70 p-6 text-left">
                  <div className="flex flex-col-reverse items-center gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                      <span className="font-semibold text-slate-600">
                        Marriage Certificate No.:
                      </span>
                      <span className="font-mono font-semibold text-[#1e3a5f]">
                        {cert.certificateNumber}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Christian Reg. No.:
                      </span>
                      <span className="text-slate-900">
                        {christian.registrationNumber}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Date of Marriage:
                      </span>
                      <span className="text-slate-900">
                        {new Date(cert.marriageDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Place of Marriage:
                      </span>
                      <span className="text-slate-900">{cert.marriagePlace}</span>

                      <span className="font-semibold text-slate-600">
                        Officiating Minister:
                      </span>
                      <span className="text-slate-900">
                        {cert.officiatingMinister}
                      </span>

                      <span className="font-semibold text-slate-600">
                        First Witness:
                      </span>
                      <span className="text-slate-900">
                        {cert.witnessOneName}
                      </span>

                      <span className="font-semibold text-slate-600">
                        Second Witness:
                      </span>
                      <span className="text-slate-900">
                        {cert.witnessTwoName}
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

              <div>
                <div className="mt-6 flex items-end justify-between px-4">
                  <div className="w-56 text-center">
                    <div className="mb-2 h-12 border-b border-slate-700" />
                    <p className="text-sm font-bold text-slate-900">
                      {cert.officiatingMinister}
                    </p>
                    <p className="text-xs text-slate-600">
                      Officiating Minister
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

