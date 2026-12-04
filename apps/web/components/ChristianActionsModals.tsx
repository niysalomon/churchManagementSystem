'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconCheck,
  IconDownload,
  IconEye,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  Christian,
  ChristianNote,
  ChristianRecommendation,
  ChristianVisit,
  MarriageCertificate,
  NoteCategory,
  VisitStatus,
  VisitType,
} from '@/types';

export type ChristianActionModalType =
  | 'recommendation'
  | 'marriage'
  | 'notes'
  | 'visits'
  | null;

interface ChristianActionsModalsProps {
  christian: Christian | null;
  activeModal: ChristianActionModalType;
  onClose: () => void;
}

const MODAL_TITLES: Record<Exclude<ChristianActionModalType, null>, string> = {
  recommendation: 'Christian Recommendation',
  marriage: 'Marriage Certificate',
  notes: 'Pastoral & Administrative Notes',
  visits: 'Plan Pastoral Visits',
};

export function ChristianActionsModals({
  christian,
  activeModal,
  onClose,
}: ChristianActionsModalsProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Recommendation state
  const [recPurpose, setRecPurpose] = useState('Parish Transfer / Good Standing');
  const [recRecipient, setRecRecipient] = useState('To Whom It May Concern');
  const [recValidUntil, setRecValidUntil] = useState('');
  const [recContent, setRecContent] = useState('');

  // Marriage certificate state
  const [spouseFullName, setSpouseFullName] = useState('');
  const [spousePhone, setSpousePhone] = useState('');
  const [marriageDate, setMarriageDate] = useState('');
  const [marriagePlace, setMarriagePlace] = useState(
    'ANGLICAN CHURCH OF RWANDA REMERA PARISH',
  );
  const [officiatingMinister, setOfficiatingMinister] = useState(
    'Rev. Dr. Samuel Habimana',
  );
  const [witnessOneName, setWitnessOneName] = useState('');
  const [witnessTwoName, setWitnessTwoName] = useState('');

  // Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>(
    NoteCategory.PASTORAL,
  );
  const [noteContent, setNoteContent] = useState('');

  // Visits state
  const [visitDate, setVisitDate] = useState('');
  const [visitType, setVisitType] = useState<VisitType>(VisitType.HOME_VISIT);
  const [assignedVisitorName, setAssignedVisitorName] = useState('');
  const [assignedVisitorPhone, setAssignedVisitorPhone] = useState('');
  const [visitLocation, setVisitLocation] = useState('');
  const [visitPurpose, setVisitPurpose] = useState('');

  useEffect(() => {
    if (christian && activeModal === 'recommendation') {
      setRecContent(
        `This is to confirm that ${christian.firstName} ${christian.lastName} (Registration No: ${christian.registrationNumber}) is a faithful and active member of ANGLICAN CHURCH OF RWANDA REMERA PARISH, belonging to ${christian.homecell?.name || 'our parish fellowship'}. To the best of our pastoral knowledge, they demonstrate Christian integrity, good character, and active participation in church life.`,
      );
    }
    if (christian && activeModal === 'visits') {
      setVisitLocation(christian.homecell?.location || '');
      setAssignedVisitorName(christian.homecell?.leaderName || '');
      setAssignedVisitorPhone(christian.homecell?.leaderPhone || '');
    }
  }, [christian, activeModal]);

  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', christian?.id],
    queryFn: () =>
      apiFetch<ChristianRecommendation[]>(
        `/certificates/recommendations/christians/${christian?.id}`,
      ),
    enabled: !!christian?.id && activeModal === 'recommendation',
  });

  const { data: marriageCerts } = useQuery({
    queryKey: ['marriage-certs', christian?.id],
    queryFn: () =>
      apiFetch<MarriageCertificate[]>(
        `/certificates/marriage/christians/${christian?.id}`,
      ),
    enabled: !!christian?.id && activeModal === 'marriage',
  });

  const { data: notes } = useQuery({
    queryKey: ['christian-notes', christian?.id],
    queryFn: () =>
      apiFetch<ChristianNote[]>(`/christians/${christian?.id}/notes`),
    enabled: !!christian?.id && activeModal === 'notes',
  });

  const { data: visits } = useQuery({
    queryKey: ['christian-visits', christian?.id],
    queryFn: () =>
      apiFetch<ChristianVisit[]>(`/christians/${christian?.id}/visits`),
    enabled: !!christian?.id && activeModal === 'visits',
  });

  const createRecMutation = useMutation({
    mutationFn: () =>
      apiFetch<ChristianRecommendation>(
        `/certificates/recommendations/christians/${christian?.id}`,
        {
          method: 'POST',
          body: JSON.stringify({
            purpose: recPurpose,
            recipientName: recRecipient,
            content: recContent,
            validUntil: recValidUntil || undefined,
          }),
        },
      ),
    onSuccess: (rec) => {
      notifications.show({
        title: 'Recommendation Issued',
        message: `Recommendation ${rec.recommendationNumber} created.`,
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['recommendations', christian?.id],
      });
      onClose();
      router.push(`/recommendations/${rec.id}`);
    },
    onError: (err) => {
      notifications.show({
        title: 'Failed',
        message: err instanceof Error ? err.message : 'Unable to issue',
        color: 'red',
      });
    },
  });

  const createMarriageMutation = useMutation({
    mutationFn: () =>
      apiFetch<MarriageCertificate>(
        `/certificates/marriage/christians/${christian?.id}`,
        {
          method: 'POST',
          body: JSON.stringify({
            spouseFullName,
            spousePhone: spousePhone || undefined,
            marriageDate,
            marriagePlace,
            officiatingMinister,
            witnessOneName,
            witnessTwoName,
          }),
        },
      ),
    onSuccess: (cert) => {
      notifications.show({
        title: 'Marriage Certificate Issued',
        message: `Certificate ${cert.certificateNumber} created.`,
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['marriage-certs', christian?.id],
      });
      onClose();
      router.push(`/marriage-certificates/${cert.id}`);
    },
    onError: (err) => {
      notifications.show({
        title: 'Failed',
        message: err instanceof Error ? err.message : 'Unable to issue',
        color: 'red',
      });
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/christians/${christian?.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({
          title: noteTitle,
          category: noteCategory,
          content: noteContent,
        }),
      }),
    onSuccess: () => {
      setNoteTitle('');
      setNoteContent('');
      notifications.show({
        title: 'Note Added',
        message: 'Pastoral note saved.',
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['christian-notes', christian?.id],
      });
    },
    onError: (err) => {
      notifications.show({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Failed to save note',
        color: 'red',
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: string) =>
      apiFetch(`/christians/notes/${noteId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['christian-notes', christian?.id],
      });
    },
  });

  const planVisitMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/christians/${christian?.id}/visits`, {
        method: 'POST',
        body: JSON.stringify({
          visitDate,
          visitType,
          assignedVisitorName,
          assignedVisitorPhone: assignedVisitorPhone || undefined,
          location: visitLocation || undefined,
          purpose: visitPurpose,
        }),
      }),
    onSuccess: () => {
      setVisitDate('');
      setVisitPurpose('');
      notifications.show({
        title: 'Visit Planned',
        message: 'Pastoral visit scheduled successfully.',
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['christian-visits', christian?.id],
      });
      queryClient.invalidateQueries({ queryKey: ['all-visits'] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Failed to schedule visit',
        color: 'red',
      });
    },
  });

  const updateVisitStatusMutation = useMutation({
    mutationFn: ({ visitId, status }: { visitId: string; status: VisitStatus }) =>
      apiFetch(`/christians/visits/${visitId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['christian-visits', christian?.id],
      });
      queryClient.invalidateQueries({ queryKey: ['all-visits'] });
    },
  });

  if (!christian || !activeModal) return null;

  return (
    <Modal
      opened={!!activeModal}
      onClose={onClose}
      size="lg"
      title={
        <div>
          <Text fw={700}>{MODAL_TITLES[activeModal]}</Text>
          <Text size="xs" c="dimmed">
            {christian.firstName} {christian.lastName} (
            {christian.registrationNumber})
          </Text>
        </div>
      }
    >
      {activeModal === 'recommendation' && (
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <Select
                label="Purpose"
                searchable
                data={[
                  'Parish Transfer / Good Standing',
                  'Employment / Character Reference',
                  'Academic / Scholarship',
                  'Travel / Visa Support',
                  'Marriage Banns / Introduction',
                ]}
                value={recPurpose}
                onChange={(v) => setRecPurpose(v || 'Parish Transfer / Good Standing')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Recipient / Addressed To"
                value={recRecipient}
                onChange={(e) => setRecRecipient(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>
          <TextInput
            label="Valid Until (Optional)"
            type="date"
            value={recValidUntil}
            onChange={(e) => setRecValidUntil(e.currentTarget.value)}
          />
          <Textarea
            label="Recommendation Letter Content"
            rows={5}
            required
            value={recContent}
            onChange={(e) => setRecContent(e.currentTarget.value)}
          />
          <Button
            loading={createRecMutation.isPending}
            onClick={() => createRecMutation.mutate()}
            disabled={!recContent.trim()}
          >
            Issue & Preview Recommendation
          </Button>

          {recommendations && recommendations.length > 0 && (
            <>
              <Divider label="Issued Recommendations" labelPosition="left" />
              <Stack gap="xs">
                {recommendations.map((rec) => (
                  <Card key={rec.id} withBorder padding="sm" radius="md">
                    <Group justify="space-between">
                      <div>
                        <Text size="sm" fw={600}>
                          {rec.recommendationNumber} — {rec.purpose}
                        </Text>
                        <Text size="xs" c="dimmed">
                          Issued {new Date(rec.issueDate).toLocaleDateString()}
                        </Text>
                      </div>
                      <Group gap="xs">
                        <Button
                          component={Link}
                          href={`/recommendations/${rec.id}`}
                          size="xs"
                          variant="light"
                          leftSection={<IconEye size={14} />}
                          onClick={onClose}
                        >
                          Preview
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          leftSection={<IconDownload size={14} />}
                          onClick={() =>
                            downloadPdfFile(
                              `/certificates/recommendations/${rec.id}/pdf`,
                              `${rec.recommendationNumber}.pdf`,
                            )
                          }
                        >
                          PDF
                        </Button>
                      </Group>
                    </Group>
                  </Card>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      )}

      {activeModal === 'marriage' && (
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Spouse Full Name"
                placeholder="e.g. Grace Mukamana"
                required
                value={spouseFullName}
                onChange={(e) => setSpouseFullName(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Spouse Phone (Optional)"
                placeholder="+250 788 000 000"
                value={spousePhone}
                onChange={(e) => setSpousePhone(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Marriage Date"
                type="date"
                required
                value={marriageDate}
                onChange={(e) => setMarriageDate(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Officiating Minister"
                required
                value={officiatingMinister}
                onChange={(e) => setOfficiatingMinister(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>
          <TextInput
            label="Place of Marriage"
            required
            value={marriagePlace}
            onChange={(e) => setMarriagePlace(e.currentTarget.value)}
          />
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="First Witness Name"
                required
                value={witnessOneName}
                onChange={(e) => setWitnessOneName(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Second Witness Name"
                required
                value={witnessTwoName}
                onChange={(e) => setWitnessTwoName(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>
          <Button
            loading={createMarriageMutation.isPending}
            onClick={() => createMarriageMutation.mutate()}
            disabled={
              !spouseFullName.trim() ||
              !marriageDate ||
              !witnessOneName.trim() ||
              !witnessTwoName.trim()
            }
          >
            Issue & Preview Marriage Certificate
          </Button>

          {marriageCerts && marriageCerts.length > 0 && (
            <>
              <Divider label="Issued Marriage Certificates" labelPosition="left" />
              <Stack gap="xs">
                {marriageCerts.map((mc) => (
                  <Card key={mc.id} withBorder padding="sm" radius="md">
                    <Group justify="space-between">
                      <div>
                        <Text size="sm" fw={600}>
                          {mc.certificateNumber} — Spouse: {mc.spouseFullName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          Marriage Date:{' '}
                          {new Date(mc.marriageDate).toLocaleDateString()}
                        </Text>
                      </div>
                      <Group gap="xs">
                        <Button
                          component={Link}
                          href={`/marriage-certificates/${mc.id}`}
                          size="xs"
                          variant="light"
                          leftSection={<IconEye size={14} />}
                          onClick={onClose}
                        >
                          Preview
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          leftSection={<IconDownload size={14} />}
                          onClick={() =>
                            downloadPdfFile(
                              `/certificates/marriage/${mc.id}/pdf`,
                              `${mc.certificateNumber}.pdf`,
                            )
                          }
                        >
                          PDF
                        </Button>
                      </Group>
                    </Group>
                  </Card>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      )}

      {activeModal === 'notes' && (
        <Stack gap="md">
          <Grid>
            <Grid.Col span={7}>
              <TextInput
                label="Note Title"
                placeholder="e.g. Baptism Preparation Follow-up"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={5}>
              <Select
                label="Category"
                data={Object.values(NoteCategory)}
                value={noteCategory}
                onChange={(v) =>
                  setNoteCategory((v as NoteCategory) || NoteCategory.PASTORAL)
                }
              />
            </Grid.Col>
          </Grid>
          <Textarea
            label="Note Details"
            rows={3}
            required
            value={noteContent}
            onChange={(e) => setNoteContent(e.currentTarget.value)}
          />
          <Button
            loading={addNoteMutation.isPending}
            onClick={() => addNoteMutation.mutate()}
            disabled={!noteTitle.trim() || !noteContent.trim()}
          >
            Save Note
          </Button>

          <Divider label="Recorded Notes" labelPosition="left" />
          {notes && notes.length > 0 ? (
            <Stack gap="xs">
              {notes.map((n) => (
                <Card key={n.id} withBorder padding="sm" radius="md">
                  <Group justify="space-between" mb={4}>
                    <Group gap="xs">
                      <Text fw={600} size="sm">
                        {n.title}
                      </Text>
                      <Badge size="xs" variant="light">
                        {n.category}
                      </Badge>
                    </Group>
                    <ActionIcon
                      color="red"
                      variant="subtle"
                      size="sm"
                      onClick={() => deleteNoteMutation.mutate(n.id)}
                      title="Delete Note"
                    >
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Group>
                  <Text size="sm">{n.content}</Text>
                  <Text size="xs" c="dimmed" mt={4}>
                    {new Date(n.createdAt).toLocaleString()}
                    {n.author
                      ? ` • By ${n.author.firstName} ${n.author.lastName}`
                      : ''}
                  </Text>
                </Card>
              ))}
            </Stack>
          ) : (
            <Text size="sm" c="dimmed">
              No pastoral notes recorded yet.
            </Text>
          )}
        </Stack>
      )}

      {activeModal === 'visits' && (
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Visit Date & Time"
                type="datetime-local"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Visit Type"
                data={Object.values(VisitType).map((v) => ({
                  value: v,
                  label: v.replace(/_/g, ' '),
                }))}
                value={visitType}
                onChange={(v) =>
                  setVisitType((v as VisitType) || VisitType.HOME_VISIT)
                }
              />
            </Grid.Col>
          </Grid>
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Assigned Visitor / Leader"
                required
                value={assignedVisitorName}
                onChange={(e) => setAssignedVisitorName(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Visitor Phone (Optional)"
                value={assignedVisitorPhone}
                onChange={(e) => setAssignedVisitorPhone(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>
          <TextInput
            label="Visit Location"
            value={visitLocation}
            onChange={(e) => setVisitLocation(e.currentTarget.value)}
          />
          <Textarea
            label="Visit Purpose"
            rows={2}
            required
            value={visitPurpose}
            onChange={(e) => setVisitPurpose(e.currentTarget.value)}
          />
          <Button
            loading={planVisitMutation.isPending}
            onClick={() => planVisitMutation.mutate()}
            disabled={
              !visitDate || !assignedVisitorName.trim() || !visitPurpose.trim()
            }
          >
            Schedule Visit
          </Button>

          <Divider label="Scheduled & Past Visits" labelPosition="left" />
          {visits && visits.length > 0 ? (
            <Stack gap="xs">
              {visits.map((v) => (
                <Card key={v.id} withBorder padding="sm" radius="md">
                  <Group justify="space-between" mb={4}>
                    <Group gap="xs">
                      <Text fw={600} size="sm">
                        {v.visitType.replace(/_/g, ' ')}
                      </Text>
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
                    </Group>
                    {v.status === VisitStatus.PLANNED && (
                      <Group gap={4}>
                        <ActionIcon
                          color="green"
                          variant="light"
                          size="sm"
                          title="Mark Completed"
                          onClick={() =>
                            updateVisitStatusMutation.mutate({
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
                            updateVisitStatusMutation.mutate({
                              visitId: v.id,
                              status: VisitStatus.CANCELLED,
                            })
                          }
                        >
                          <IconX size={14} />
                        </ActionIcon>
                      </Group>
                    )}
                  </Group>
                  <Text size="sm">{v.purpose}</Text>
                  <Text size="xs" c="dimmed" mt={4}>
                    When: {new Date(v.visitDate).toLocaleString()} • Visitor:{' '}
                    {v.assignedVisitorName}
                    {v.location ? ` • Location: ${v.location}` : ''}
                  </Text>
                </Card>
              ))}
            </Stack>
          ) : (
            <Text size="sm" c="dimmed">
              No visits planned for this Christian yet.
            </Text>
          )}
        </Stack>
      )}
    </Modal>
  );
}

