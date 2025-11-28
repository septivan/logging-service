# Logging Service

Simple service that consumes events from a RabbitMQ `employee.events` exchange and stores profile update and status-change logs in PostgreSQL.

**Tech:** NestJS, TypeScript, TypeORM, PostgreSQL, RabbitMQ (`amqplib`).

## Overview
- Listens to `employee.events` (topic exchange) and consumes messages via queues `profile.logging` (routing key `profile.update`) and `employee.status` (routing key `employee.status`).
- Persists events to the `log_profile_updates` table with full JSON `payload`, `event_type`, and `created_at` timestamp.
- Exposes a small admin HTTP endpoint to query logs by `employeeId`.

## Important files
- `src/entities/log_profile_update.entity.ts` — TypeORM entity
- `migrations/001_init_logging.sql` — SQL migration to create `log_profile_updates`
- `src/rabbitmq/rabbitmq.service.ts` — RabbitMQ consumer and bindings
- `src/logging/logging.service.ts` — DB save and query logic
- `src/logging/logging.controller.ts` — GET `/logs/:employeeId` endpoint

## Environment
Copy `.env.example` to `.env` and set:
- `POSTGRES_URL` (e.g. `postgresql://postgres:admin@localhost:5432/logging_db`)
- `RABBITMQ_URL` (e.g. `amqp://localhost`)
- `PORT` (optional)

## Install & run (local)
1. Install dependencies:

```powershell
npm ci
```

2. Apply DB migration (example using `psql`):

```powershell
psql "postgresql://postgres:admin@localhost:5432/logging_db" -f migrations/001_init_logging.sql
```

3. Start in development mode:

```powershell
npm run start:dev
```

## Run with Docker Compose

```powershell
docker-compose up --build
```

## API
- `GET /logs/:employeeId?from=&to=` — returns logs for an employee; optional `from`/`to` ISO timestamps to filter.

## Example RabbitMQ publisher (Node)

```js
const amqp = require('amqplib');

async function publishProfileUpdate() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  const ch = await conn.createChannel();
  const exchange = 'employee.events';
  await ch.assertExchange(exchange, 'topic', { durable: true });
  const msg = { employeeId: 'UUID', changes: { firstName: 'Alice' }, updatedAt: new Date().toISOString() };
  ch.publish(exchange, 'profile.update', Buffer.from(JSON.stringify(msg)));
  await ch.close();
  await conn.close();
}

publishProfileUpdate().catch(console.error);
```

## Notes
- Migration enables `pgcrypto` for UUID generation if available and creates `log_profile_updates`.
- Consumers ack messages on success and nack without requeue on failure; consider adding retry/reconnect logic for production.
- Entities are loaded from `__dirname + '/**/*.entity{.ts,.js}'` and migrations are SQL files in `migrations/`.

If you'd like, I can add a `npm run migrate` helper, a health-check endpoint, or improved RabbitMQ reconnect/retry logic.
