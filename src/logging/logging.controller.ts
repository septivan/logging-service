import { Controller, Get, Param, Query } from '@nestjs/common';
import { LoggingService } from './logging.service';

@Controller('logs')
export class LoggingController {
  constructor(private readonly svc: LoggingService) {}

  @Get(':employeeId')
  async getLogs(
    @Param('employeeId') employeeId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.svc.getLogsForEmployee(employeeId, from, to);
  }
}
