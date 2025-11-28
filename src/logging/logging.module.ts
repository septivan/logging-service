import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggingService } from './logging.service';
import { LoggingController } from './logging.controller';
import { LogProfileUpdate } from '../entities/log_profile_update.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LogProfileUpdate])],
  providers: [LoggingService],
  controllers: [LoggingController],
  exports: [LoggingService],
})
export class LoggingModule {}
