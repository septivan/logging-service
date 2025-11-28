import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'log_profile_updates' })
export class LogProfileUpdate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  employee_id: string;

  @Column({ type: 'varchar', length: 255 })
  event_type: string;

  @Column({ type: 'jsonb', nullable: true })
  payload: any;

  @CreateDateColumn({ type: 'timestamp with time zone', name: 'created_at' })
  created_at: Date;
}
