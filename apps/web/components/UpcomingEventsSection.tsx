'use client';

import {
  ActionIcon,
  Badge,
  Card,
  Container,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  IconCalendarEvent,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconMapPin,
} from '@tabler/icons-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { UpcomingEvent } from '@/types';

interface UpcomingEventsSectionProps {
  events: UpcomingEvent[];
  isLoading?: boolean;
}

const CATEGORY_COLORS = ['indigo', 'amber', 'teal', 'blue', 'orange'] as const;

function getCategoryColor(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('music') || lower.includes('carol')) return 'amber';
  if (lower.includes('disciple') || lower.includes('baptism')) return 'teal';
  if (lower.includes('leader')) return 'blue';
  if (lower.includes('outreach') || lower.includes('youth')) return 'orange';
  let sum = 0;
  for (let i = 0; i < category.length; i += 1) {
    sum += category.charCodeAt(i);
  }
  return CATEGORY_COLORS[sum % CATEGORY_COLORS.length];
}

function formatDateParts(dateStr: string): { day: string; month: string; year: string } {
  const parsed = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { day: '--', month: 'TBA', year: '' };
  }
  return {
    day: String(parsed.getDate()).padStart(2, '0'),
    month: parsed
      .toLocaleDateString('en-US', { month: 'short' })
      .toUpperCase(),
    year: String(parsed.getFullYear()),
  };
}

function formatTimeLabel(time: string | null): string {
  if (!time) return '';
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const h = parseInt(match[1], 10);
  const m = match[2];
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

function formatTimeRange(ev: UpcomingEvent): string {
  const start = formatTimeLabel(ev.startTime);
  const end = formatTimeLabel(ev.endTime);
  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  return 'Time TBA';
}

function UpcomingEventCard({ ev }: { ev: UpcomingEvent }) {
  const { day, month, year } = formatDateParts(ev.eventDate);
  const badgeColor = getCategoryColor(ev.category || 'Parish Event');
  const timeText = formatTimeRange(ev);

  return (
    <Card
      withBorder
      padding={0}
      radius="md"
      bg="white"
      h="100%"
      className="flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md"
    >
      {ev.photoUrl && (
        <div className="relative h-48 w-full overflow-hidden bg-slate-200">
          <img
            src={ev.photoUrl}
            alt={ev.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex w-14 flex-col items-center justify-center rounded-lg bg-[#15294b]/95 py-2 text-white shadow-md backdrop-blur-sm">
            <span className="text-lg font-extrabold leading-none">{day}</span>
            <span className="mt-0.5 text-[10px] font-bold tracking-wider text-amber-300">
              {month}
            </span>
          </div>
          <div className="absolute right-3 top-3">
            <Badge color={badgeColor} variant="filled" size="sm" className="shadow-sm">
              {ev.category}
            </Badge>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {!ev.photoUrl && (
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-[#15294b] py-2 text-white">
              <span className="text-lg font-extrabold leading-none">{day}</span>
              <span className="mt-0.5 text-[10px] font-bold tracking-wider text-amber-300">
                {month}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <Group justify="space-between" gap="xs" wrap="wrap">
                <Badge size="sm" color={badgeColor} variant="light">
                  {ev.category}
                </Badge>
                <Text size="xs" fw={600} c="dimmed">
                  {year}
                </Text>
              </Group>
            </div>
          </div>
        )}

        <Title order={4} className="line-clamp-2 text-[#15294b]">
          {ev.title}
        </Title>

        <Stack gap={4} mt="xs" mb="sm">
          <Group gap={6} wrap="nowrap">
            <IconClock size={14} className="shrink-0 text-amber-600" />
            <Text size="xs" fw={600} c="dark.6">
              {timeText}
            </Text>
          </Group>
          <Group gap={6} wrap="nowrap">
            <IconMapPin size={14} className="shrink-0 text-slate-500" />
            <Text size="xs" c="dimmed" className="truncate">
              {ev.venue}
            </Text>
          </Group>
        </Stack>

        {ev.description && (
          <Text size="sm" c="dimmed" lh={1.55} className="mt-auto line-clamp-3">
            {ev.description}
          </Text>
        )}
      </div>
    </Card>
  );
}

export function UpcomingEventsSection({
  events,
  isLoading = false,
}: UpcomingEventsSectionProps) {
  const isCarousel = events.length > 5;
  const [perView, setPerView] = useState(3);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth < 768) {
        setPerView(1);
      } else if (window.innerWidth < 1024) {
        setPerView(2);
      } else {
        setPerView(3);
      }
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const slides = useMemo(() => {
    if (!isCarousel) return [];
    const chunks: UpcomingEvent[][] = [];
    for (let i = 0; i < events.length; i += perView) {
      chunks.push(events.slice(i, i + perView));
    }
    return chunks;
  }, [events, isCarousel, perView]);

  const totalSlides = slides.length;

  useEffect(() => {
    if (activeSlide >= totalSlides && totalSlides > 0) {
      setActiveSlide(0);
    }
  }, [activeSlide, totalSlides]);

  useEffect(() => {
    if (!isCarousel || totalSlides <= 1 || isPaused) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isCarousel, totalSlides, isPaused]);

  const goToPrev = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToNext = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goToNext();
      else goToPrev();
    }
    touchStartX.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isCarousel || totalSlides <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    }
  };

  return (
    <section
      id="events"
      className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-16"
    >
      <Container size="xl">
        <Stack align="center" ta="center" mb="xl" gap="xs">
          <Group gap="xs">
            <IconCalendarEvent size={18} className="text-indigo-700" />
            <Text size="xs" fw={800} tt="uppercase" c="indigo">
              Parish Calendar
            </Text>
          </Group>
          <Title order={2} className="font-serif text-3xl text-[#15294b]">
            Special Upcoming Events
          </Title>
          <Text c="dimmed" maw={640} size="sm">
            Mark your calendar and invite family and neighbors to our upcoming
            parish services, fellowships, conferences, and community gatherings.
          </Text>
        </Stack>

        {isLoading ? (
          <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
            {[1, 2, 3].map((idx) => (
              <Skeleton key={idx} height={260} radius="md" />
            ))}
          </SimpleGrid>
        ) : events.length === 0 ? (
          <Card withBorder padding="xl" radius="md" bg="white" ta="center">
            <Stack align="center" gap="xs" py="md">
              <IconCalendarEvent size={32} className="text-slate-400" />
              <Text fw={600} className="text-[#15294b]">
                No Upcoming Events Scheduled Right Now
              </Text>
              <Text size="sm" c="dimmed" maw={460}>
                Please check back soon or join us this Sunday for our regular
                English, Kinyarwanda, and Youth worship services.
              </Text>
            </Stack>
          </Card>
        ) : isCarousel ? (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Upcoming Parish Events"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="focus:outline-none"
          >
            <Group justify="space-between" align="center" mb="md" wrap="wrap" gap="sm">
              <Group gap="xs">
                <Badge color="indigo" variant="light" size="md">
                  {events.length} Upcoming Events
                </Badge>
                <Text size="xs" c="dimmed" fw={500}>
                  Slide {activeSlide + 1} of {totalSlides}
                </Text>
              </Group>

              <Group gap="xs">
                <ActionIcon
                  variant="default"
                  size="lg"
                  radius="xl"
                  aria-label="Previous event slide"
                  onClick={goToPrev}
                  className="border-slate-300 bg-white text-[#15294b] shadow-sm hover:bg-slate-100"
                >
                  <IconChevronLeft size={18} />
                </ActionIcon>
                <ActionIcon
                  variant="default"
                  size="lg"
                  radius="xl"
                  aria-label="Next event slide"
                  onClick={goToNext}
                  className="border-slate-300 bg-white text-[#15294b] shadow-sm hover:bg-slate-100"
                >
                  <IconChevronRight size={18} />
                </ActionIcon>
              </Group>
            </Group>

            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{
                  transform: `translate3d(-${activeSlide * 100}%, 0, 0)`,
                }}
              >
                {slides.map((group, slideIdx) => (
                  <div
                    key={slideIdx}
                    aria-hidden={slideIdx !== activeSlide}
                    className="w-full shrink-0 px-0.5"
                  >
                    <SimpleGrid
                      cols={{ base: 1, md: 2, lg: 3 }}
                      spacing="lg"
                    >
                      {group.map((ev) => (
                        <UpcomingEventCard key={ev.id} ev={ev} />
                      ))}
                    </SimpleGrid>
                  </div>
                ))}
              </div>
            </div>

            {totalSlides > 1 && (
              <Group justify="center" gap={8} mt="lg">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={idx === activeSlide ? 'true' : undefined}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-200 ${idx === activeSlide
                      ? 'w-8 bg-[#15294b]'
                      : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                  />
                ))}
              </Group>
            )}
          </div>
        ) : (
          <SimpleGrid
            cols={{
              base: 1,
              md: events.length === 1 ? 1 : 2,
              lg: events.length === 2 || events.length === 4 ? 2 : 3,
            }}
            spacing="lg"
          >
            {events.map((ev) => (
              <UpcomingEventCard key={ev.id} ev={ev} />
            ))}
          </SimpleGrid>
        )}
      </Container>
    </section>
  );
}

