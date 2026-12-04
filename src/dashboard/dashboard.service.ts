import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { ChristianCertificate } from '../certificates/entities/christian-certificate.entity';
import { Christian } from '../christians/entities/christian.entity';
import {
  CertificateStatus,
  HomecellStatus,
  ProfileStatus,
} from '../common/enums/domain.enums';
import { Homecell } from '../homecells/entities/homecell.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
    @InjectRepository(Homecell)
    private readonly homecellsRepo: Repository<Homecell>,
    @InjectRepository(ChristianCertificate)
    private readonly certificatesRepo: Repository<ChristianCertificate>,
  ) {}

  async getAdminStats() {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalChristians,
      activeChristians,
      pendingRegistrations,
      suspendedChristians,
      inactiveChristians,
      totalHomecells,
      activeHomecells,
      christiansThisMonth,
      certificatesIssued,
    ] = await Promise.all([
      this.christiansRepo.count({ where: { isDeleted: false } }),
      this.christiansRepo.count({
        where: { isDeleted: false, profileStatus: ProfileStatus.ACTIVE },
      }),
      this.christiansRepo.count({
        where: { isDeleted: false, profileStatus: ProfileStatus.PENDING },
      }),
      this.christiansRepo.count({
        where: { isDeleted: false, profileStatus: ProfileStatus.SUSPENDED },
      }),
      this.christiansRepo.count({
        where: { isDeleted: false, profileStatus: ProfileStatus.INACTIVE },
      }),
      this.homecellsRepo.count(),
      this.homecellsRepo.count({ where: { status: HomecellStatus.ACTIVE } }),
      this.christiansRepo.count({
        where: {
          isDeleted: false,
          createdAt: MoreThanOrEqual(startOfMonth),
        },
      }),
      this.certificatesRepo.count({
        where: [
          { certificateStatus: CertificateStatus.ISSUED },
          { certificateStatus: CertificateStatus.REISSUED },
        ],
      }),
    ]);

    return {
      totalChristians,
      activeChristians,
      pendingRegistrations,
      suspendedChristians,
      inactiveChristians,
      totalHomecells,
      activeHomecells,
      christiansThisMonth,
      certificatesIssued,
    };
  }
}

