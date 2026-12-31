# Installation and recovery · Установка и восстановление

[English start](../README.md) · [Начало на русском](../README.ru.md)

## English

**Chat.** Send [START.md](../START.md) as a file or paste its full text into a private chat. Explicitly request an interview. A link alone may be inaccessible or only produce a summary. If the host truncates the document, use a file-capable assistant. The first reply should invite one answer, with no tool request. If it doesn't, check that the host read the instructions and that you asked to start.

**Reusable skill.** For an assistant that supports SKILL.md, inspect [strategy-session](../skills/strategy-session/SKILL.md). Copy that entire directory into the host's designated private skills directory using its normal installation method. Do not replace an existing skill. Check that the entry point, license and six references are present. Start a new chat, explicitly request a Personal Strategist interview and check for one question. If the name is not discovered, use the standalone file. To uninstall, remove only the installed skill through your host. Notes must live separately.

**Local files.** Inspect [setup.py](../tools/setup.py) before running it. From an extracted release on Linux or macOS with Python 3.10+ and an existing private parent directory, run the first command once. Use the second to compare the installed instructions with the selected release.

```bash
python3 tools/setup.py "$HOME/MyStrategy" --lang en
python3 tools/setup.py "$HOME/MyStrategy" --lang en --check
```

The new folder contains START.md and a starter HANDOFF.md. This does not install a background process or provider integration. The check reads the instructions and checks that the handoff is a regular file without reading its contents. A successful check does not prove that the model followed the guide. A failed check can indicate a different language, release, missing file or modified guide. Stop on unexpected files, links or an interrupted install. Inspect the destination and try a fresh path. Never delete an existing workspace to rerun setup.

**Privacy, backup and update.** The project needs no service, network, API key, database or startup entry. Check host storage, sharing, backup and sync settings separately. Use a real directory outside any repository, shared folder or cloud-synced tree. The helper cannot detect all sync tools or filesystem policies. Save reviewed personal notes in your own private backup. Download the desired release, create a second folder, verify it, and copy only your reviewed notes there. To roll back, reopen the previous folder. Keep private notes outside the project even in a fork.

## Русский

**Беседа.** Передай [START.ru.md](../START.ru.md) файлом или вставь полностью в личный чат. Попроси начать интервью. По одной ссылке чат может только пересказать страницу. Если текст обрезается, выбери чат с поддержкой файлов. В первом ответе ожидается один вопрос без запроса доступа. Если этого не произошло, уточни, удалось ли прочесть инструкцию и прозвучала ли просьба начать.

**Навык.** Если среда поддерживает SKILL.md, осмотри [strategy-session](../skills/strategy-session/SKILL.md). Скопируй эту папку целиком в личный каталог навыков по правилам своей среды. Если такое имя уже есть, остановись. Проверь наличие основной инструкции, лицензии и шести файлов в references. В новом чате явно попроси провести интервью по Personal Strategist. Должен прозвучать один вопрос. Если навык недоступен, используй автономный файл. Для удаления убери только установленный навык штатными средствами. Записи храни отдельно.

**Локальные файлы.** Изучи [setup.py](../tools/setup.py). В терминале macOS или Linux с Python 3.10+ из корня распакованного проекта один раз выполни первую команду. Вторая команда сверяет установленную инструкцию с выбранной версией. Родительская папка должна существовать и быть личной.

```bash
python3 tools/setup.py "$HOME/MyStrategy" --lang ru
python3 tools/setup.py "$HOME/MyStrategy" --lang ru --check
```

В новой папке появятся русская инструкция START.md и заготовка HANDOFF.md. Фоновых процессов и подключений к сервисам нет. Проверка сверяет инструкцию и убеждается, что файл для переноса существует, не читая его содержимое. Работа модели этой командой не проверяется. Если проверка не прошла, сверь язык, версию, наличие и целостность файлов. При появлении неожиданных ссылок, файлов или сбое установки осмотри папку. Для повтора выбери новое место. Не удаляй папку с записями ради повторной установки.

**Приватность, копирование и обновление.** Сервер, сеть, ключи, база данных и автозапуск проекту не нужны. Отдельно проверь настройки своего чата, обмена файлами и резервных копий. Выбери папку вне репозиториев, общего доступа и облачной синхронизации. Утилита не видит все программы синхронизации и настройки файловой системы. Сохрани проверенные записи в своем личном резервном хранилище. Для обновления скачай нужный выпуск, создай вторую папку, проверь ее и перенеси в нее только свои проверенные записи. Для возврата открой прежнюю папку. Личные записи не должны попадать даже в твою копию репозитория.

## Local transfer · Локальный перенос

**From chat** accepts only one PS-DRAFT-1 strategy, as a UTF-8 JSON file or pasted text. Use the examples in the standalone guides for a test. Check the preview and add it as a draft. **Open JSON** restores a full PS-1 archive and asks before replacing any work in this tab. **Save JSON** creates a new download. Keep previous files private and check that you have the intended version before closing the tab. Earlier workbook releases may reject extended text from 0.9.1. Use a separate copy of the original archive if you return to an earlier release.

**Из чата** загружает одну стратегию PS-DRAFT-1 из текста или файла JSON в UTF-8. Примеры для проверки есть в инструкциях START. Проверь форму и добавь черновик. **Открыть JSON** восстанавливает всю тетрадь PS-1 и запрашивает подтверждение перед заменой записей или правок. **Сохранить JSON** создает новую выгрузку. Старые файлы сохраняются отдельно. Проверь загрузку перед закрытием вкладки. Прежние версии могут не прочесть длинные поля из 0.9.1. Для отката к ним используй отдельную копию исходной тетради.

## Maintainer checks · Проверки для разработчика

Use a clean source tree. Run from its root. Use Python 3.10+ and Node.js 18+ for the core checks. The browser test also needs an available playwright-core module and a local Chromium executable specified in CHROME. Use synthetic fixtures only.

```bash
python3 tools/build.py --check
python3 tools/studio.py --check
python3 -m unittest discover -s tests -v
node tests/browser.cjs
node tests/notes.cjs
node tests/exchange.cjs
```

After changing the prompts in either README or editing the workbook sources run `python3 tools/studio.py`. After editing the six references, run `python3 tools/build.py` before the checks. Verify the tagged tree against [distribution.txt](../distribution.txt), inspect the actual diff and each external link, then retest the plain-text files using a clean chat. Use a new release for fixes. Never silently change a published tag.

## Which route works here? · Что доступно в моей среде

| Environment / Среда | Start / Начало | Verified scope / Граница проверки |
| --- | --- | --- |
| Phone chat / Чат на телефоне | Paste the short prompt. If needed, paste the full START text. / Вставь короткий промпт, при необходимости весь текст START. | Prompt layout tested at 360 px. Link access depends on the host. / Проверена ширина, доступ к ссылкам зависит от чата. |
| Project with files / Проект с файлами | Add one START file as instructions, use a private chat. / Дай проекту одну инструкцию START и открой закрытый чат. | The two files are tested locally. Ask the assistant to identify the last section before relying on its reading. / Сборка проверена. Попроси назвать последний раздел, чтобы проверить чтение. |
| Local agent / Локальный агент | Follow the setup procedure above after choosing a new private folder. / Согласуй новую личную папку и следуй процедуре выше. | Creation and check tested on Linux with synthetic files. / Создание и проверка испытаны на Linux с вымышленными данными. |
| Offline workbook / Тетрадь | Open STUDIO.html locally in a browser. / Открой STUDIO.html локально в браузере. | Chromium, RU and EN, JSON round trip. / Chromium, оба языка, перенос через JSON. |

A successful file test does not verify cross-chat memory, account permissions or a calendar connection. Only use an existing host integration after scope and consent are clear. If unavailable, the participant can supply a redacted excerpt. Never ask for credentials.

Проверка файла не подтверждает память между чатами и доступ к аккаунтам. Для подключения используй только доступный в среде штатный способ после согласования цели и границ. При отсутствии подключения хватит обезличенного отрывка. Не запрашивай пароли и ключи.
