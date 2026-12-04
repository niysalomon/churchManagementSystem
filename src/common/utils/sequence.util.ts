import { ObjectLiteral, Repository } from 'typeorm';

export async function generateYearlyCode<T extends ObjectLiteral>(
  repo: Repository<T>,
  columnName: string,
  prefix: string,
): Promise<string> {
  const year = new Date().getFullYear();
  const codePrefix = `${prefix}-${year}-`;

  const latest = await repo
    .createQueryBuilder('entity')
    .select(`entity.${columnName}`, 'code')
    .where(`entity.${columnName} LIKE :pattern`, { pattern: `${codePrefix}%` })
    .orderBy(`entity.${columnName}`, 'DESC')
    .limit(1)
    .getRawOne<{ code?: string }>();

  let nextNumber = 1;
  if (latest?.code) {
    const parts = latest.code.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastSeq)) {
      nextNumber = lastSeq + 1;
    }
  }

  return `${codePrefix}${String(nextNumber).padStart(6, '0')}`;
}

