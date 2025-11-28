import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';
import { LoggingService } from '../logging/logging.service';

@Injectable()
export class RabbitMQService implements OnModuleInit {
  private readonly logger = new Logger(RabbitMQService.name);
  private conn: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;

  constructor(private readonly loggingService: LoggingService) {}

  async onModuleInit() {
    const url = process.env.RABBITMQ_URL;
    try {
      this.conn = await amqp.connect(url);
      this.channel = await this.conn.createChannel();

      const exchange = process.env.RABBITMQ_EXCHANGE;
      await this.channel.assertExchange(exchange, process.env.RABBITMQ_EXCHANGE_TYPE, { durable: true });

      const employeeLogQueue = process.env.RABBITMQ_QUEUE;
      await this.channel.assertQueue(employeeLogQueue, { durable: true });
      
      const routingKeys = [process.env.RABBITMQ_EXCHANGE_KEY_CREATE, process.env.RABBITMQ_EXCHANGE_KEY_UPDATE, process.env.RABBITMQ_EXCHANGE_KEY_DELETE];
      for (const rk of routingKeys) {
        await this.channel.bindQueue(employeeLogQueue, exchange, rk);
      }

      // consume profile updates
      await this.channel.consume(employeeLogQueue, async (msg) => {
        if (!msg) return;
        try {
          const rk = msg.fields.routingKey;
          const content = msg.content.toString();
          const payload = JSON.parse(content);

          await this.loggingService.createLog({
            employee_id: payload.data.id,
            event_type: rk,
            payload : payload.data,
          });
          this.channel!.ack(msg);
        } catch (err) {
          this.logger.error('Failed to process profile logging message', err as any);
          this.channel!.nack(msg, false, false);
        }
      });

      this.logger.log('Connected to RabbitMQ and consumers set up');
    } catch (err) {
      this.logger.error('RabbitMQ connection error', err as any);
      // let the process crash or continue retry strategies could be added
    }
  }
}
