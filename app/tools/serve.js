// Посмотреть приложение на компьютере: npm run serve → открыть адрес из консоли.
import { startServer } from './static-server.js';

const port = Number(process.env.PORT) || 8080;
const s = await startServer({ port });
console.log(`Приложение: ${s.appUrl}\nСтенды (только для проверок): ${s.appUrl}stand/\nОстановить: Ctrl+C`);
