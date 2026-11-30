// timecapsule-opener: Lambda-функция открытия капсул TimeCapsule (LR7, Часть 2).
//
// Запускает EventBridge Scheduler (timecapsule-dev-open-capsules, rate(1 minute)) асинхронно.
// Открывает капсулы, у которых наступило open_at, и возвращает их id.
// Назначение OnSuccess = тема timecapsule-dev-events: служба Lambda публикует запись о вызове
// (responsePayload.opened) сама, код функции в интернет и в SNS не ходит.
// Повторный запуск безопасен: UPDATE трогает только капсулы с opened_at IS NULL.
import postgres from 'postgres';

const sql = postgres({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.PGSSLMODE === 'no-verify' ? { rejectUnauthorized: false } : 'require',
  max: 1,
  connect_timeout: 5,
  idle_timeout: 2,
});

export const handler = async () => {
  const rows = await sql`
    UPDATE capsules
       SET opened_at = (now() AT TIME ZONE 'UTC')
     WHERE opened_at IS NULL
       AND open_at <= (now() AT TIME ZONE 'UTC')
    RETURNING id`;
  const opened = rows.map((r) => r.id);
  console.log(`opened ${opened.length} capsule(s): ${opened.join(',')}`);
  return { opened };
};
