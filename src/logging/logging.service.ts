import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogProfileUpdate } from '../entities/log_profile_update.entity';

@Injectable()
export class LoggingService {
  constructor(
    @InjectRepository(LogProfileUpdate)
    private readonly repo: Repository<LogProfileUpdate>,
  ) {}

  async createLog(obj: Partial<LogProfileUpdate>) {
    const ent = this.repo.create(obj as any);
    return this.repo.save(ent);
  }

  async getLogsForEmployee(employeeId: string, from?: string, to?: string) {
    const qb = this.repo.createQueryBuilder('l').where('l.employee_id = :employeeId', { employeeId });
    if (from) qb.andWhere('l.created_at >= :from', { from });
    if (to) qb.andWhere('l.created_at <= :to', { to });
    qb.orderBy('l.created_at', 'DESC');
    return qb.getMany();
  }
}
