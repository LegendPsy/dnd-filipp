# Роботы

Два разных: «Новичок» ходит по экранам, как человек впервые, «Вечер партией» (ниже) гоняет связь шести телефонов без экрана.

## «Новичок»

Проходит дорогу до конца и сверяет, случилось ли то, что он выбрал. Законы записаны в начале `novice.js`, дорога повторяется по зерну.

```
node tools/robots/novice.js level ranger@1,wizard@4 seed=1 times=3     взять уровень; часто хочет второй класс
node tools/robots/novice.js make seed=1 times=3                        создать героя с нуля и поднять до выбранного уровня
node tools/robots/novice.js gm ranger@2+multi part=8                   «Мастер разрешил»: прибавилось ли что у героя
node tools/robots/novice.js find race,bg world=any,greyhawk            каждое имя и его описка в «Найти»
node tools/robots/novice.js night 1                                    то, что идёт ночью (части 1, 2, 3)
```

Добавки: `size=iphone` (и другие из `table.js`), `skin=carnival`, `hands=2` браузеров сразу. Другая версия приложения: `APP=/папка/app`.
Снимки мига находки и путь словами: `/tmp/novice`. Сервер героев закрыт: браузер только через `closed-browser.js`.

- **Ночь**: `.github/workflows/robots.yml`, 02:37 по Тбилиси, каждую ночь другие дороги. Чем кончилась: `node tools/night.js --status`.
- **Экзамен**: `node tools/robots/exam.js`, ошибки живых людей на тех версиях, где они были. Нашёл человек, а не мы: сначала допиши случай
  туда и научи робота его ловить, потом чини.
- **Чего он не видит**: плавность и нагрев настоящего телефона, вкус, «непонятно, зачем это здесь». Это по-прежнему люди.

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
