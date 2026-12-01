# timecapsule-opener

Lambda-функция `timecapsule-dev-opener` приложения [TimeCapsule](https://github.com/srulimoisovich-cloud/timecapsule) (ЛР7, Часть 2).

EventBridge Scheduler `timecapsule-dev-open-capsules` вызывает её асинхронно раз в минуту (`rate(1 minute)`). Функция ставит `opened_at` капсулам, у которых наступило `open_at`, и возвращает `{"opened":[id, ...]}`. Результат в тему `timecapsule-dev-events` пересылает назначение OnSuccess, SDK SNS в коде нет.

- Node.js 22, x86_64, 256 МБ, таймаут 10 с, VPC: приватные подсети, SG `timecapsule-dev-lambda-sg`, выхода в интернет нет.
- Драйвер `postgres` 3.4.9. Zip собирается так же, как у [timecapsule-mailer](https://github.com/srulimoisovich-cloud/timecapsule-mailer): `npm ci --omit=dev`, без `node_modules` в репозитории.
- Роли: `timecapsule-dev-opener-role` (VPC, логи, `sns:Publish` на тему), вызов из Scheduler через `timecapsule-dev-sched-opener`.

Повторный вызов безопасен: `UPDATE ... WHERE opened_at IS NULL`.
