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
import {
  IconAward,
  IconBook,
  IconBuildingChurch,
  IconCalendarEvent,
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
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/services/api';
import {
  ChurchSettings,
  Homecell,
  PaginatedResponse,
  UserRole,
} from '@/types';

const SERVICE_SCHEDULE = [
  {
    title: '1st Sunday Service (Kinyarwanda)',
    day: 'Every Sunday',
    time: '7:30 AM – 9:30 AM',
    location: 'Main Sanctuary, EAR Remera',
    description:
      'Traditional Anglican liturgy, vibrant choir praise, Holy Communion (1st & 3rd Sundays), and biblical preaching.',
  },
  {
    title: '2nd Sunday Service (English)',
    day: 'Every Sunday',
    time: '9:45 AM – 11:45 AM',
    location: 'Main Sanctuary & Youth Hall',
    description:
      'Contemporary Anglican worship in English with dedicated Sunday School classes for children and teens.',
  },
  {
    title: 'Midweek Prayer & Bible Study',
    day: 'Every Wednesday',
    time: '5:30 PM – 7:00 PM',
    location: 'Remera Parish Chapel',
    description:
      'Intercessory prayer for families, the Diocese of Kigali, the nation, and verse-by-verse Scripture exposition.',
  },
  {
    title: 'Neighborhood Homecell Fellowships',
    day: 'Thursdays & Fridays',
    time: '6:00 PM – 7:30 PM',
    location: 'Remera, Kimironko & Kacyiru Cells',
    description:
      'Small-group discipleship, mutual care, testimony sharing, and pastoral support right in your neighborhood.',
  },
];

const UPCOMING_EVENTS = [
  {
    day: '14',
    month: 'DEC',
    category: 'Parish Worship',
    color: 'indigo',
    title: 'Parish Thanksgiving & Harvest Sunday',
    time: '8:00 AM – 12:30 PM',
    venue: 'EAR Remera Main Sanctuary',
    description:
      'A united bilingual thanksgiving service celebrating God’s faithfulness across all homecells and parish ministries.',
  },
  {
    day: '21',
    month: 'DEC',
    category: 'Music & Carols',
    color: 'amber',
    title: 'Nine Lessons & Christmas Carols Service',
    time: '4:00 PM – 6:30 PM',
    venue: 'EAR Remera Main Sanctuary',
    description:
      'An evening of Scripture readings, Parish Choir anthems, candlelit carols, and Advent reflections for the whole community.',
  },
  {
    day: '10',
    month: 'JAN',
    category: 'Discipleship',
    color: 'teal',
    title: 'Baptism & Confirmation Preparation Launch',
    time: '9:00 AM – 11:00 AM',
    venue: 'Parish Catechism Hall',
    description:
      'Orientation for new believers and youth preparing for Christian baptism and Anglican confirmation.',
  },
  {
    day: '24',
    month: 'JAN',
    category: 'Leadership',
    color: 'blue',
    title: 'Homecell Leaders & Stewards Summit',
    time: '8:30 AM – 1:00 PM',
    venue: 'EAR Remera Conference Room',
    description:
      'Annual vision alignment, pastoral care training, and member registry planning for all cell leaders.',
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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
    { href: '#about', label: 'About EAR Remera' },
    { href: '#services', label: 'Services' },
    { href: '#communications', label: 'Notices' },
    { href: '#events', label: 'Events' },
    { href: '#homecells', label: 'Homecells' },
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
                  component={Link}
                  href="/login"
                  size="lg"
                  variant="white"
                  className="text-[#15294b]"
                >
                  Member & Admin Portal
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
              <Card
                radius="lg"
                padding="xl"
                className="border border-white/15 bg-white/10 text-white backdrop-blur-md"
              >
                <Stack gap="md">
                  <Group justify="space-between">
                    <Text fw={700} size="lg" className="text-amber-300">
                      Join Us This Sunday
                    </Text>
                    <Badge color="teal" variant="filled">
                      All Are Welcome
                    </Badge>
                  </Group>
                  <Divider color="rgba(255,255,255,0.18)" />
                  <Group align="flex-start" gap="sm" wrap="nowrap">
                    <IconClock size={20} className="mt-0.5 shrink-0 text-amber-300" />
                    <div>
                      <Text fw={600} size="sm">
                        Sunday Worship Services
                      </Text>
                      <Text size="sm" className="text-slate-200">
                        7:30 AM (Kinyarwanda) • 9:45 AM (English)
                      </Text>
                    </div>
                  </Group>
                  <Group align="flex-start" gap="sm" wrap="nowrap">
                    <IconMapPin size={20} className="mt-0.5 shrink-0 text-amber-300" />
                    <div>
                      <Text fw={600} size="sm">
                        Parish Location
                      </Text>
                      <Text size="sm" className="text-slate-200">
                        {churchAddress}
                      </Text>
                    </div>
                  </Group>
                  <Group align="flex-start" gap="sm" wrap="nowrap">
                    <IconPhone size={20} className="mt-0.5 shrink-0 text-amber-300" />
                    <div>
                      <Text fw={600} size="sm">
                        Parish Office & Inquiries
                      </Text>
                      <Text size="sm" className="text-slate-200">
                        {churchContact}
                      </Text>
                    </div>
                  </Group>
                </Stack>
              </Card>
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

      {/* Weekly Services & Worship Schedule */}
      <section id="services" className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-16">
        <Container size="xl">
          <Stack align="center" ta="center" mb="xl" gap="xs">
            <Text size="xs" fw={800} tt="uppercase" c="indigo">
              Worship With Us
            </Text>
            <Title order={2} className="font-serif text-3xl text-[#15294b]">
              Weekly Services & Fellowship Times
            </Title>
            <Text c="dimmed" maw={640} size="sm">
              Whether you prefer Kinyarwanda liturgical worship, English service,
              midweek prayer, or local homecell gatherings, there is a place for
              you at EAR Remera.
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
            {SERVICE_SCHEDULE.map((svc) => (
              <Card key={svc.title} withBorder padding="lg" radius="md" bg="white" h="100%">
                <Badge variant="light" color="indigo" mb="sm">
                  {svc.day}
                </Badge>
                <Title order={4} className="text-[#15294b]" mb="xs">
                  {svc.title}
                </Title>
                <Group gap={6} mb={4}>
                  <IconClock size={15} className="text-amber-600" />
                  <Text size="sm" fw={600}>
                    {svc.time}
                  </Text>
                </Group>
                <Group gap={6} mb="sm">
                  <IconMapPin size={15} className="text-slate-500" />
                  <Text size="xs" c="dimmed">
                    {svc.location}
                  </Text>
                </Group>
                <Text size="sm" c="dimmed">
                  {svc.description}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </section>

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

      {/* Upcoming Events */}
      <section id="events" className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-16">
        <Container size="xl">
          <Stack align="center" ta="center" mb="xl" gap="xs">
            <Group gap="xs">
              <IconCalendarEvent size={18} className="text-indigo-700" />
              <Text size="xs" fw={800} tt="uppercase" c="indigo">
                Parish Calendar
              </Text>
            </Group>
            <Title order={2} className="font-serif text-3xl text-[#15294b]">
              Upcoming Events at EAR Remera
            </Title>
            <Text c="dimmed" maw={620} size="sm">
              Mark your calendar and invite family and neighbors to our upcoming
              services, fellowship conferences, and parish gatherings.
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            {UPCOMING_EVENTS.map((ev) => (
              <Card key={ev.title} withBorder padding="lg" radius="md" bg="white">
                <div className="flex items-start gap-4">
                  <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-[#15294b] py-2.5 text-white">
                    <span className="text-xl font-extrabold leading-none">
                      {ev.day}
                    </span>
                    <span className="mt-1 text-[11px] font-bold tracking-wider text-amber-300">
                      {ev.month}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <Group justify="space-between" gap="xs" mb={4}>
                      <Badge size="sm" color={ev.color} variant="light">
                        {ev.category}
                      </Badge>
                      <Text size="xs" fw={600} c="dimmed">
                        {ev.time}
                      </Text>
                    </Group>
                    <Title order={4} className="text-[#15294b]">
                      {ev.title}
                    </Title>
                    <Text size="xs" c="dimmed" mt={2} mb="xs">
                      Venue: {ev.venue}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {ev.description}
                    </Text>
                  </div>
                </div>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </section>

      {/* Active Homecells Fellowship (Database-driven) */}
      <section id="homecells" className="scroll-mt-20 bg-white py-16">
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
                <Link
                  href="/login"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Member & Admin Login
                </Link>
                <a
                  href="#services"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Sunday Service Schedule
                </a>
                <a
                  href="#events"
                  className="text-sm text-slate-300 no-underline hover:text-amber-300"
                >
                  Upcoming Parish Events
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
    </div>
  );
}
