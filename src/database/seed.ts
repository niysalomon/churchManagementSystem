import * as argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';
import dataSource from './data-source';
import { Homecell } from '../homecells/entities/homecell.entity';
import { Christian } from '../christians/entities/christian.entity';
import { ChristianCertificate } from '../certificates/entities/christian-certificate.entity';
import { ChurchSettings } from '../church-settings/entities/church-settings.entity';
import {
  CertificateStatus,
  Gender,
  HomecellStatus,
  ProfileStatus,
  TimeHereOption,
  UserRole,
} from '../common/enums/domain.enums';

async function seed() {
  await dataSource.initialize();
  console.log('Connected to MySQL for seeding...');

  const settingsRepo = dataSource.getRepository(ChurchSettings);
  const homecellRepo = dataSource.getRepository(Homecell);
  const christianRepo = dataSource.getRepository(Christian);
  const certRepo = dataSource.getRepository(ChristianCertificate);

  // 1. Church Settings
  const existingSettings = await settingsRepo.find();
  if (existingSettings.length === 0) {
    await settingsRepo.save(
      settingsRepo.create({
        id: uuidv4(),
        churchName: 'ANGLICAN CHURCH OF RWANDA REMERA PARISH',
        churchLogoUrl: null,
        churchAddress: 'KG 11 Ave, Remera, Gasabo District, Kigali, Rwanda',
        churchContactInfo: 'Tel: +250 788 000 111 | Email: info@earremera.org | www.earremera.org',
        authorizedLeaderName: 'Rev. Samuel Habimana',
        authorizedLeaderPosition: 'Parish Vicar / Senior Pastor',
        certificateFooterText:
          'This certificate confirms active Christian fellowship and membership in good standing with ANGLICAN CHURCH OF RWANDA REMERA PARISH.',
        requireRegistrationApproval: true,
      }),
    );
    console.log('Seeded church settings.');
  }

  // 2. Homecells
  const homecellSeeds = [
    {
      name: 'Bethel Homecell',
      description: 'Fellowship group for central district families and young professionals.',
      location: 'Kacyiru Sector, Plot 42',
      leaderName: 'Elder Jean Paul Mugisha',
      leaderPhone: '+250 788 123 456',
      status: HomecellStatus.ACTIVE,
    },
    {
      name: 'Shiloh Homecell',
      description: 'Weekly Bible study and prayer fellowship in Remera.',
      location: 'Remera, Airport Road',
      leaderName: 'Deaconess Marie Claire Uwase',
      leaderPhone: '+250 788 234 567',
      status: HomecellStatus.ACTIVE,
    },
    {
      name: 'Zion Youth Homecell',
      description: 'Vibrant youth and university student fellowship.',
      location: 'Kimironko, Near Main Market',
      leaderName: 'Brother Eric Ndayishimiye',
      leaderPhone: '+250 788 345 678',
      status: HomecellStatus.ACTIVE,
    },
    {
      name: 'Moriah Homecell',
      description: 'Evening prayer and discipleship cell.',
      location: 'Gikondo, Sector Office Road',
      leaderName: 'Elder Grace Mukamana',
      leaderPhone: '+250 788 456 789',
      status: HomecellStatus.INACTIVE,
    },
  ];

  const homecells: Homecell[] = [];
  for (const hc of homecellSeeds) {
    let existing = await homecellRepo.findOne({ where: { name: hc.name } });
    if (!existing) {
      existing = await homecellRepo.save(homecellRepo.create({ id: uuidv4(), ...hc }));
    }
    homecells.push(existing);
  }
  console.log(`Seeded ${homecells.length} homecells.`);

  // 3. Admin and Sample Christians
  const defaultPasswordHash = await argon2.hash('Password123!');
  const year = new Date().getFullYear();

  const adminEmail = 'admin@church.org';
  let admin = await christianRepo.findOne({ where: { email: adminEmail } });
  if (!admin) {
    admin = await christianRepo.save(
      christianRepo.create({
        id: uuidv4(),
        registrationNumber: `CHR-${year}-000001`,
        firstName: 'Samuel',
        lastName: 'Habimana',
        phoneNumber: '+250 788 000 001',
        email: adminEmail,
        timeYouHaveBeenHere: TimeHereOption.MORE_THAN_5_YEARS,
        gender: Gender.MALE,
        homecellId: homecells[0].id,
        passwordHash: defaultPasswordHash,
        role: UserRole.ADMIN,
        profileStatus: ProfileStatus.ACTIVE,
        isDeleted: false,
      }),
    );
    console.log('Seeded admin user: admin@church.org / Password123!');
  }

  const sampleChristians = [
    {
      registrationNumber: `CHR-${year}-000002`,
      firstName: 'Alice',
      lastName: 'Uwimana',
      phoneNumber: '+250 788 111 222',
      email: 'alice.uwimana@example.com',
      timeYouHaveBeenHere: TimeHereOption.ONE_TO_THREE_YEARS,
      gender: Gender.FEMALE,
      homecellId: homecells[0].id,
      profileStatus: ProfileStatus.ACTIVE,
    },
    {
      registrationNumber: `CHR-${year}-000003`,
      firstName: 'David',
      lastName: 'Nshimiyimana',
      phoneNumber: '+250 788 222 333',
      email: 'david.nshimiyimana@example.com',
      timeYouHaveBeenHere: TimeHereOption.THREE_TO_FIVE_YEARS,
      gender: Gender.MALE,
      homecellId: homecells[1].id,
      profileStatus: ProfileStatus.ACTIVE,
    },
    {
      registrationNumber: `CHR-${year}-000004`,
      firstName: 'Esther',
      lastName: 'Mukeshimana',
      phoneNumber: '+250 788 333 444',
      email: 'esther.mukeshimana@example.com',
      timeYouHaveBeenHere: TimeHereOption.LESS_THAN_1_MONTH,
      gender: Gender.FEMALE,
      homecellId: homecells[2].id,
      profileStatus: ProfileStatus.PENDING,
    },
    {
      registrationNumber: `CHR-${year}-000005`,
      firstName: 'Emmanuel',
      lastName: 'Bizimana',
      phoneNumber: '+250 788 444 555',
      email: 'emmanuel.bizimana@example.com',
      timeYouHaveBeenHere: TimeHereOption.SIX_MONTHS_TO_1_YEAR,
      gender: Gender.MALE,
      homecellId: homecells[0].id,
      profileStatus: ProfileStatus.SUSPENDED,
    },
  ];

  let alice: Christian | null = null;
  for (const sc of sampleChristians) {
    let existing = await christianRepo.findOne({ where: { email: sc.email } });
    if (!existing) {
      existing = await christianRepo.save(
        christianRepo.create({
          id: uuidv4(),
          ...sc,
          passwordHash: defaultPasswordHash,
          role: UserRole.CHRISTIAN,
          isDeleted: false,
          createdBy: admin.id,
        }),
      );
    }
    if (sc.email === 'alice.uwimana@example.com') {
      alice = existing;
    }
  }
  console.log('Seeded sample Christians (password: Password123!).');

  // 4. Sample Certificate for Alice
  if (alice) {
    const existingCert = await certRepo.findOne({
      where: { christianId: alice.id },
    });
    if (!existingCert) {
      await certRepo.save(
        certRepo.create({
          id: uuidv4(),
          christianId: alice.id,
          certificateNumber: `CHC-${year}-000001`,
          issueDate: new Date(),
          issuedBy: admin.id,
          certificateStatus: CertificateStatus.ISSUED,
          reprintCount: 0,
        }),
      );
      console.log(`Seeded certificate CHC-${year}-000001 for Alice Uwimana.`);
    }
  }

  await dataSource.destroy();
  console.log('Seeding completed successfully.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});

