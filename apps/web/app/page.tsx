'use client';

import {
  Badge,
  Button,
  Card,
  Container,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAward,
  IconBook,
  IconBuilding,
  IconBuildingChurch,
  IconClock,
  IconCompass,
  IconHeartHandshake,
  IconHomeHeart,
  IconMail,
  IconMapPin,
  IconMenu2,
  IconNews,
  IconPhone,
  IconShieldCheck,
  IconSpeakerphone,
  IconUserPlus,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { FacilityBookingModal } from '@/components/FacilityBookingModal';
import { FacilityCard } from '@/components/FacilityCard';
import { PublicGallerySection } from '@/components/PublicGallerySection';
import { UpcomingEventsSection } from '@/components/UpcomingEventsSection';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/services/api';
import {
  ChurchFacility,
  ChurchSettings,
  Homecell,
  PaginatedResponse,
  UpcomingEvent,
  UserRole,
} from '@/types';

const SUNDAY_SERVICES = [
  {
    name: 'English Service',
    label: '1st Morning Worship',
    time: '8:00 AM – 10:00 AM',
  },
  {
    name: 'Kinyarwanda Service',
    label: '2nd Parish Worship',
    time: '10:00 AM – 1:00 PM',
  },
  {
    name: 'Youth Service',
    label: 'Afternoon Fellowship',
    time: '3:00 PM – 6:00 PM',
  },
];

const PARISH_ANNOUNCEMENTS = [
  {
    tag: 'Member Registry',
    color: 'indigo',
    date: 'Updated Weekly',
    title: '2026 Christian Membership & Homecell Verification',
    summary:
      'All parishioners of ANGLICAN CHURCH OF RWANDA REMERA PARISH are encouraged to register or update their personal profile and assigned homecell through our online registry portal.',
  },
  {
    tag: 'Pastoral Care',
    color: 'teal',
    date: 'Every Tuesday & Thursday',
    title: 'Parish Office & Pastoral Counseling Hours',
    summary:
      'Our clergy and parish administrators are available from 9:00 AM to 4:00 PM for spiritual counseling, marriage preparation, and official Christian registration certificates.',
  },
  {
    tag: 'Community Outreach',
    color: 'orange',
    date: 'Monthly Initiative',
    title: 'Mothers’ Union & Diaconal Compassion Drive',
    summary:
      'Donations of school supplies and household essentials for vulnerable families in Remera Sector are collected every first Sunday after both services.',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedFacility, setSelectedFacility] =
    useState<ChurchFacility | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['public-church-settings'],
    queryFn: () => apiFetch<ChurchSettings>('/church-settings'),
  });

  const { data: homecellsData } = useQuery({
    queryKey: ['public-homecells-preview'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Homecell>>(
        '/homecells?activeOnly=true&limit=6',
      ),
  });

  const { data: upcomingEvents = [], isLoading: loadingEvents } = useQuery({
    queryKey: ['public-upcoming-events'],
    queryFn: () => apiFetch<UpcomingEvent[]>('/upcoming-events'),
  });

  const { data: facilities = [] } = useQuery({
    queryKey: ['public-facilities'],
    queryFn: () => apiFetch<ChurchFacility[]>('/facilities'),
  });

  const handleBookFacility = (facility: ChurchFacility) => {
    if (!user) {
      notifications.show({
        title: 'Login Required',
        message: 'Please sign in first to book a church facility.',
        color: 'indigo',
      });
      router.push(
        `/login?redirect=${encodeURIComponent(`/facilities?book=${facility.id}`)}`,
      );
      return;
    }
    setSelectedFacility(facility);
    setBookingModalOpen(true);
  };

  const churchName =
    settings?.churchName || 'ANGLICAN CHURCH OF RWANDA REMERA PARISH';
  const churchAddress =
    settings?.churchAddress ||
    'KG 11 Ave, Remera, Gasabo District, Kigali, Rwanda';
  const churchContact =
    settings?.churchContactInfo ||
    'Tel: +250 788 000 111 | Email: info@earremera.org';
  const leaderName =
    settings?.authorizedLeaderName || 'Rev. Samuel Habimana';
  const leaderPosition =
    settings?.authorizedLeaderPosition || 'Parish Vicar / Senior Pastor';

  const navLinks = [
    { href: '#about', label: 'About ' },
    { href: '#events', label: 'Upcoming Events' },
    { href: '#communications', label: 'Notices' },
    { href: '#homecells', label: 'Homecells' },
    { href: '#facilities', label: 'Facilities' },
    { href: '#gallery', label: 'Gallery' },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900">
      {/* Sticky Semantic Header & Responsive Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <Container size="xl" py="sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              aria-current="page"
              className="flex min-w-0 items-center gap-3 no-underline"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/70 bg-[#15294b] text-amber-300 shadow-sm">
                {settings?.churchLogoUrl ? (
                  <img
                    src={settings.churchLogoUrl}
                    alt={churchName}
                    className="h-8 w-8 object-contain"
                  />
                ) : (
                  <IconBuildingChurch size={24} />
                )}
              </div>
              <div className="min-w-0">
                <Text
                  fw={800}
                  size="sm"
                  className="truncate tracking-wide text-[#15294b]"
                >
                  EAR REMERA PARISH
                </Text>
                <Text size="xs" c="dimmed" className="truncate">
                  {churchName}
                </Text>
              </div>
            </Link>

            <nav aria-label="Primary" className="flex items-center gap-2">
              <ul className="hidden list-none items-center gap-1 p-0 m-0 lg:flex">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-100 hover:text-[#15294b]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              <Group gap="xs" visibleFrom="sm">
                {user ? (
                  <Button
                    component={Link}
                    href={user.role === UserRole.ADMIN ? '/admin' : '/dashboard'}
                    color="indigo"
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <>
                    <Button component={Link} href="/login" variant="subtle">
                      Member Login
                    </Button>
                    <Button component={Link} href="/register" color="indigo">
                      Register Now
                    </Button>
                  </>
                )}
              </Group>

              <button
                type="button"
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-parish-menu"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 lg:hidden"
              >
                {mobileNavOpen ? <IconX size={18} /> : <IconMenu2 size={18} />}
                <span>Menu</span>
              </button>
            </nav>
          </div>

          {mobileNavOpen && (
            <div
              id="mobile-parish-menu"
              className="mt-3 border-t border-slate-200 pt-3 lg:hidden"
            >
              <Stack gap="xs">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 no-underline hover:bg-slate-100"
                  >
                    {item.label}
                  </a>
                ))}
                <Divider />
                {user ? (
                  <Button
                    component={Link}
                    href={user.role === UserRole.ADMIN ? '/admin' : '/dashboard'}
                    fullWidth
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <Group grow>
                    <Button component={Link} href="/login" variant="outline">
                      Member Login
                    </Button>
                    <Button component={Link} href="/register">
                      Register Now
                    </Button>
                  </Group>
                )}
              </Stack>
            </div>
          )}
        </Container>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#10203d] via-[#17305c] to-[#1e3f73] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #f59e0b 1px, transparent 1px), radial-gradient(circle at 80% 70%, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <Container size="xl" py={{ base: 48, md: 76 }} className="relative">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <Badge
                size="lg"
                radius="sm"
                variant="light"
                color="yellow"
                mb="md"
              >
                Diocese of Kigali • Province of the Anglican Church of Rwanda
              </Badge>
              <Title
                order={1}
                className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl"
              >
                {churchName}
              </Title>
              <Text
                size="lg"
                className="mt-4 max-w-2xl leading-relaxed text-slate-200"
              >
                Welcome to <strong>EAR Remera</strong> — a Christ-centered
                Anglican parish in Kigali devoted to reverent worship, faithful
                biblical teaching, vibrant neighborhood homecells, and
                compassionate service to our community.
              </Text>

              <Group mt="xl" gap="sm">
                <Button
                  component={Link}
                  href="/register"
                  size="lg"
                  color="yellow"
                  className="text-slate-950"
                  leftSection={<IconUserPlus size={20} />}
                >
                  Christian Registration
                </Button>
                <Button
                  component="a"
                  href="#events"
                  size="lg"
                  variant="outline"
                  color="gray"
                  className="border-white/40 text-white hover:bg-white/10"
                >
                  Upcoming Events
                </Button>
              </Group>
            </div>

            {/* Parish Quick Info Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl ring-1 ring-slate-900/10">
                <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-5">
                  <Group justify="space-between" align="center" wrap="wrap" gap="xs">
                    <div>
                      <Text
                        size="xs"
                        fw={700}
                        tt="uppercase"
                        className="tracking-wider text-indigo-700"
                      >
                        Sunday Worship Schedule
                      </Text>
                      <Text fw={800} size="xl" className="mt-0.5 text-[#15294b]">
                        Join Us This Sunday
                      </Text>
                    </div>
                    <Badge color="teal" variant="light" size="md" radius="sm">
                      All Are Welcome
                    </Badge>
                  </Group>
                </div>

                <Stack gap="md" p="lg">
                  <Stack gap={10}>
                    {SUNDAY_SERVICES.map((svc) => (
                      <div
                        key={svc.name}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 transition hover:border-indigo-200 hover:bg-indigo-50/40"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#15294b] text-amber-300 shadow-sm">
                            <IconClock size={16} />
                          </span>
                          <div className="min-w-0">
                            <Text fw={700} size="sm" className="leading-snug text-[#15294b]">
                              {svc.name}
                            </Text>
                            <Text size="xs" className="leading-tight text-slate-500">
                              {svc.label}
                            </Text>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-[#15294b] shadow-sm">
                          {svc.time}
                        </span>
                      </div>
                    ))}
                  </Stack>

                  <Divider color="gray.2" />

                  <Stack gap="xs">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                        <IconMapPin size={16} />
                      </span>
                      <div className="min-w-0">
                        <Text fw={700} size="xs" tt="uppercase" className="tracking-wide text-slate-500">
                          Parish Location
                        </Text>
                        <Text size="sm" fw={500} className="text-slate-800">
                          {churchAddress}
                        </Text>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                        <IconPhone size={16} />
                      </span>
                      <div className="min-w-0">
                        <Text fw={700} size="xs" tt="uppercase" className="tracking-wide text-slate-500">
                          Parish Office & Inquiries
                        </Text>
                        <Text size="sm" fw={500} className="text-slate-800">
                          {churchContact}
                        </Text>
                      </div>
                    </div>
                  </Stack>
                </Stack>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* About EAR Remera Section */}
      <section id="about" className="scroll-mt-20 bg-white py-16">
        <Container size="xl">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <Text size="xs" fw={800} tt="uppercase" c="indigo" mb="xs">
                About Our Parish
              </Text>
              <Title order={2} className="font-serif text-3xl text-[#15294b]">
                Rooted in the Gospel, Serving Remera & Beyond
              </Title>
              <Text c="dimmed" mt="md" lh={1.7}>
                <strong>EAR Remera</strong> ({churchName}) is a vibrant local
                congregation within the Diocese of Kigali, Province of the
                Anglican Church of Rwanda. For generations, our parish has been
                a spiritual home where believers of all ages gather around the
                Word of God, the historic Anglican sacraments, and authentic
                Christian fellowship.
              </Text>
              <Text c="dimmed" mt="sm" lh={1.7}>
                Through neighborhood homecells across Remera, Kimironko,
                Kacyiru, and Gikondo, active youth and children’s ministries,
                choirs, Mothers’ Union, Fathers’ Union, and community outreach,
                we equip every believer to grow in Christ and shine His light in
                daily life.
              </Text>

              <Card withBorder radius="md" padding="md" mt="lg" bg="slate.0">
                <Group justify="space-between" wrap="wrap" gap="sm">
                  <div>
                    <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                      Parish Leadership
                    </Text>
                    <Text fw={700} size="md" className="text-[#15294b]">
                      {leaderName}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {leaderPosition}
                    </Text>
                  </div>
                  <Button component={Link} href="/register" variant="light">
                    Become a Registered Member
                  </Button>
                </Group>
              </Card>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <Card withBorder padding="lg" radius="md" h="100%">
                  <ThemeIcon size={42} radius="md" variant="light" color="indigo" mb="sm">
                    <IconBook size={22} />
                  </ThemeIcon>
                  <Title order={4} mb="xs">
                    Word & Liturgy
                  </Title>
                  <Text size="sm" c="dimmed">
                    Sound biblical exposition paired with reverent Anglican
                    prayer, praise, and regular celebration of Holy Communion.
                  </Text>
                </Card>

                <Card withBorder padding="lg" radius="md" h="100%">
                  <ThemeIcon size={42} radius="md" variant="light" color="teal" mb="sm">
                    <IconUsersGroup size={22} />
                  </ThemeIcon>
                  <Title order={4} mb="xs">
                    Homecell Community
                  </Title>
                  <Text size="sm" c="dimmed">
                    Weekly neighborhood fellowships ensuring every Christian is
                    known, prayed for, and spiritually nurtured.
                  </Text>
                </Card>

                <Card withBorder padding="lg" radius="md" h="100%">
                  <ThemeIcon size={42} radius="md" variant="light" color="orange" mb="sm">
                    <IconHeartHandshake size={22} />
                  </ThemeIcon>
                  <Title order={4} mb="xs">
                    Compassion & Mission
                  </Title>
                  <Text size="sm" c="dimmed">
                    Holistic outreach supporting education, vulnerable families,
                    hospital visitation, and local evangelism in Kigali.
                  </Text>
                </Card>

                <Card withBorder padding="lg" radius="md" h="100%">
                  <ThemeIcon size={42} radius="md" variant="light" color="amber" mb="sm">
                    <IconCompass size={22} />
                  </ThemeIcon>
                  <Title order={4} mb="xs">
                    Youth & Families
                  </Title>
                  <Text size="sm" c="dimmed">
                    Dedicated Sunday School, confirmation classes, youth
                    fellowships, and marriage enrichment programs.
                  </Text>
                </Card>
              </SimpleGrid>
            </div>
          </div>
        </Container>
      </section>

      {/* Upcoming Events (Database-driven, slides when > 5 events) */}
      <UpcomingEventsSection
        events={upcomingEvents}
        isLoading={loadingEvents}
      />

      {/* Parish Communications & Announcements */}
      <section id="communications" className="scroll-mt-20 bg-white py-16">
        <Container size="xl">
          <Group justify="space-between" align="flex-end" mb="xl" wrap="wrap">
            <div>
              <Group gap="xs" mb="xs">
                <IconSpeakerphone size={18} className="text-indigo-700" />
                <Text size="xs" fw={800} tt="uppercase" c="indigo">
                  Parish Communications
                </Text>
              </Group>
              <Title order={2} className="font-serif text-3xl text-[#15294b]">
                Notices & Pastoral Updates
              </Title>
            </div>
            <Button component={Link} href="/register" variant="light">
              Join Parish Registry
            </Button>
          </Group>

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
            {PARISH_ANNOUNCEMENTS.map((notice) => (
              <Card
                key={notice.title}
                withBorder
                padding="xl"
                radius="md"
                className="border-t-4 border-t-[#15294b]"
                h="100%"
              >
                <Group justify="space-between" mb="sm">
                  <Badge color={notice.color} variant="light">
                    {notice.tag}
                  </Badge>
                  <Text size="xs" c="dimmed">
                    {notice.date}
                  </Text>
                </Group>
                <Title order={4} mb="xs" className="text-[#15294b]">
                  {notice.title}
                </Title>
                <Text size="sm" c="dimmed" lh={1.6}>
                  {notice.summary}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </section>

      {/* Active Homecells Fellowship (Database-driven) */}
      <section id="homecells" className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-16">
        <Container size="xl">
          <Group justify="space-between" align="flex-end" mb="xl" wrap="wrap">
            <div>
              <Group gap="xs" mb="xs">
                <IconHomeHeart size={18} className="text-teal-700" />
                <Text size="xs" fw={800} tt="uppercase" c="teal">
                  Neighborhood Fellowships
                </Text>
              </Group>
              <Title order={2} className="font-serif text-3xl text-[#15294b]">
                Active EAR Remera Homecells
              </Title>
              <Text size="sm" c="dimmed" mt={4}>
                Connect with an active homecell near your home when you
                register.
              </Text>
            </div>
            <Button component={Link} href="/register" color="teal">
              Select a Homecell & Register
            </Button>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {(homecellsData?.items || []).map((hc) => (
              <Card key={hc.id} withBorder padding="lg" radius="md" h="100%">
                <Group justify="space-between" mb="xs">
                  <Title order={4} className="text-[#15294b]">
                    {hc.name}
                  </Title>
                  <Badge color="green" variant="light">
                    Active
                  </Badge>
                </Group>
                <Text size="sm" c="dimmed" mb="sm">
                  {hc.description ||
                    'Weekly fellowship, prayer, and mutual care in Christ.'}
                </Text>
                <Divider my="xs" />
                <Stack gap={4}>
                  <Group gap={6}>
                    <IconMapPin size={14} className="text-slate-500" />
                    <Text size="xs">{hc.location}</Text>
                  </Group>
                  <Group gap={6}>
                    <IconUsersGroup size={14} className="text-slate-500" />
                    <Text size="xs">
                      Leader: <strong>{hc.leaderName}</strong> ({hc.leaderPhone})
                    </Text>
                  </Group>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </section>

      {/* Church Facilities & Reservations */}
      <section
        id="facilities"
        className="scroll-mt-20 border-t border-slate-200 bg-white py-16"
      >
        <Container size="xl">
          <Group justify="space-between" align="flex-end" mb="xl" wrap="wrap">
            <div>
              <Group gap="xs" mb="xs">
                <IconBuilding size={18} className="text-indigo-700" />
                <Text size="xs" fw={800} tt="uppercase" c="indigo">
                  Facility Reservations
                </Text>
              </Group>
              <Title order={2} className="font-serif text-3xl text-[#15294b]">
                Church Facilities Available for Booking
              </Title>
              <Text size="sm" c="dimmed" mt={4}>
                Browse our parish halls and sanctuaries. Sign in as a member to
                submit a reservation request for admin approval.
              </Text>
            </div>
            {user ? (
              <Button component={Link} href="/facilities" variant="light" color="indigo">
                My Reservations
              </Button>
            ) : (
              <Button
                component={Link}
                href="/login?redirect=%2Ffacilities"
                variant="light"
                color="indigo"
              >
                Sign In to Book
              </Button>
            )}
          </Group>

          {facilities.length === 0 ? (
            <Card withBorder padding="xl" radius="md" bg="slate.0" ta="center">
              <Stack align="center" gap="xs">
                <IconBuilding size={32} className="text-slate-400" />
                <Text size="sm" c="dimmed">
                  Church facilities for booking will appear here once registered
                  by the parish administrator.
                </Text>
              </Stack>
            </Card>
          ) : (
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
              {facilities.map((fac) => (
                <FacilityCard
                  key={fac.id}
                  facility={fac}
                  onBook={handleBookFacility}
                />
              ))}
            </SimpleGrid>
          )}
        </Container>
      </section>

      {/* Public Media Gallery */}
      <PublicGallerySection />

      {/* Digital Member & Certificate Portal */}
      <section className="border-t border-slate-200 bg-indigo-50/50 py-16">
        <Container size="xl">
          <Stack align="center" ta="center" mb="xl" gap="xs">
            <Text size="xs" fw={800} tt="uppercase" c="indigo">
              Digital Parish Services
            </Text>
            <Title order={2} className="font-serif text-3xl text-[#15294b]">
              Christian Registration & Certificate Portal
            </Title>
            <Text c="dimmed" maw={640} size="sm">
              Manage your church membership seamlessly online with verified
              records and official documentation.
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
            <Card withBorder padding="xl" radius="md" bg="white" h="100%">
              <ThemeIcon size={44} radius="md" variant="light" color="indigo" mb="md">
                <IconUserPlus size={24} />
              </ThemeIcon>
              <Title order={4} mb="xs">
                Online Self-Registration
              </Title>
              <Text size="sm" c="dimmed">
                New and existing Christians can submit their details, select
                their neighborhood homecell, and receive parish approval.
              </Text>
            </Card>

            <Card withBorder padding="xl" radius="md" bg="white" h="100%">
              <ThemeIcon size={44} radius="md" variant="light" color="teal" mb="md">
                <IconShieldCheck size={24} />
              </ThemeIcon>
              <Title order={4} mb="xs">
                Verified Member Profile
              </Title>
              <Text size="sm" c="dimmed">
                Log in securely to view your parish registration number,
                homecell leader contact, and keep your contact details updated.
              </Text>
            </Card>

            <Card withBorder padding="xl" radius="md" bg="white" h="100%">
              <ThemeIcon size={44} radius="md" variant="light" color="amber" mb="md">
                <IconAward size={24} />
              </ThemeIcon>
              <Title order={4} mb="xs">
                Official Registration Certificates
              </Title>
              <Text size="sm" c="dimmed">
                Active members can preview, print in A4 portrait, and download
                official PDF Christian Registration Certificates with unique
                serial numbers.
              </Text>
            </Card>
          </SimpleGrid>
        </Container>
      </section>

      {/* Parish Footer */}
      <footer className="bg-[#10203d] py-12 text-slate-300">
        <Container size="xl">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <Group gap="xs" mb="sm">
                <IconBuildingChurch size={24} className="text-amber-300" />
                <Text fw={700} size="md" className="text-white">
                  {churchName}
                </Text>
              </Group>
              <Text size="sm" className="text-slate-300" lh={1.6}>
                Province of the Anglican Church of Rwanda — Diocese of Kigali.
                Proclaiming Christ, nurturing disciples, and serving Remera in
                love.
              </Text>
            </div>

            <div>
              <Text fw={700} size="sm" className="text-white" mb="sm">
                Parish Office & Contact
              </Text>
              <Stack gap="xs">
                <Group gap="xs" align="flex-start" wrap="nowrap">
                  <IconMapPin size={16} className="mt-0.5 shrink-0 text-amber-300" />
                  <Text size="sm">{churchAddress}</Text>
                </Group>
                <Group gap="xs" align="flex-start" wrap="nowrap">
                  <IconMail size={16} className="mt-0.5 shrink-0 text-amber-300" />
                  <Text size="sm">{churchContact}</Text>
                </Group>
                <Group gap="xs" align="flex-start" wrap="nowrap">
                  <IconNews size={16} className="mt-0.5 shrink-0 text-amber-300" />
                  <Text size="sm">
                    {leaderName} — {leaderPosition}
                  </Text>
                </Group>
              </Stack>
            </div>

            <div>
              <Text fw={700} size="sm" className="text-white" mb="sm">
                Quick Portal Links
              </Text>
              <Stack gap={6}>
                <Link
                  href="/register"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Christian Self-Registration
                </Link>
                <a
                  href="#events"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Upcoming Parish Events
                </a>
                <a
                  href="#homecells"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Neighborhood Homecells
                </a>
                <a
                  href="#facilities"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Book Church Facilities
                </a>
              </Stack>
            </div>
          </div>

          <Divider my="lg" color="rgba(255,255,255,0.12)" />
          <Group justify="space-between" wrap="wrap" gap="xs">
            <Text size="xs" className="text-slate-400">
              © {new Date().getFullYear()} {churchName}. All rights reserved.
            </Text>
            <Text size="xs" className="text-slate-400">
              EAR Remera Parish Christian Registration & Management System
            </Text>
          </Group>
        </Container>
      </footer>

      <FacilityBookingModal
        facility={selectedFacility}
        opened={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => router.push('/facilities')}
      />
    </div>
  );
}
