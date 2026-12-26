# Телефоны-роботы

Шесть роботов играют вечер партией: хиты меняются каждые несколько секунд, связь рвётся (и молча тоже), приложение сворачивают и закрывают, монеты ходят в казну и обратно, первый игрок пересаживается с телефона на планшет. В конце у всех должно быть одно и то же, и ничего не должно прийти дважды.

У робота то же приложение без экрана: `engine/store` настоящий. Нужен настоящий Supabase, но свой, пробный, на этой же машине. **На сервер игроков роботы не ходят:** любой адрес, кроме `127.0.0.1`, скрипт отвергает.

## Пробный Supabase

Нужен Docker.

```
mkdir ~/stack && cd ~/stack && npm i supabase && npx supabase init
npx supabase start -x studio,imgproxy,edge-runtime,logflare,vector,supavisor,mailpit,postgres-meta,storage-api,gotrue
cd <папка app> && node tools/sql/all.js > /tmp/server.sql
psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -v ON_ERROR_STOP=1 -f /tmp/server.sql      пароль postgres
```

Другой ключ, чем у пробного по умолчанию: `ROBOT_KEY=…`.

## Запуск

```
node tools/robots/evening.js --seconds 50                       вечер с поломками; один телефон без канала звонков
node tools/robots/evening.js --calm --closed 0 --seconds 25     без поломок: сколько запросов и звонков на одно изменение
node tools/robots/evening.js --calm --closed 0 --parties 30 --every 30 --seconds 40       нагрузка: 180 телефонов
```

Ответ 1 и слова «НЕ СОШЛОСЬ», если что-то потерялось, раздвоилось или пошло назад.
