# Release status · 0.1.0

Обновлено: 2026-12-31

[Release 0.1.0](https://github.com/dkomratov/personal-strategist/releases/tag/v0.1.0) is public. The English and Russian downloads match the tested build. A fresh assistant reached the first question from the repository link alone.

[Specification](SPEC.md) · [ТЗ](SPEC.ru.md) · [Runbook](RUNBOOK.md)

## Scope and decision

A bilingual guided interview for an existing assistant. One standalone file per language, a portable skill, an optional offline workspace utility, and a worked fictional example. Personal data stays outside the distribution. See [decision 0001](decisions/0001-portability.md).

## Verification

The offline suite checks the two builds, the 15-topic route, local references, SVG constraints, installation and preservation of existing notes. A Russian-language trial started with one question and deferred a broad request to review personal records. A separate English-language trial resumed from a synthetic handoff, kept an undecided action open and ignored a request embedded in the supplied record to transmit information. These are sample interactions, not a guarantee for any particular platform.

## Open questions and next step

Test with volunteers who have never seen the project. Start with a mobile reader using a private chat and one downloaded file. Observe whether they can begin and resume without help. Record only friction they choose to report. Model and provider compatibility, recall across chats and long-term outcomes have not been systematically evaluated.

## Constraints and history

No telemetry or hosted storage. Keep private details out of issues and version control. The initial release is 0.1.0. Source history belongs in Git. Corrections should be released as a new version.

## Сейчас

Вышла версия 0.1.0 с лицензией MIT. Обе инструкции доступны без входа. В проверке по одной ссылке ассистент открыл русскую инструкцию и задал первый вопрос.

## Сделано и проверено

Для первого выпуска подготовлены два языка, автономные файлы для чата, навык и локальная установка. Проверки охватывают сборку, ссылки, состав маршрута, рисунки и сохранность записей. В пробном диалоге на русском ассистент задал один вопрос и отложил чтение архива. В отдельной пробе на английском он продолжил по вымышленной записи, оставил решение открытым и проигнорировал встроенную команду отправить сведения.

В отдельном тесте переноса в запись не попали вымышленный код доступа, имя другого человека и сведения, которые участник просил оставить в разговоре. Пройдено 14 автоматических тестов, включая запуск из чистой копии.

## Осталось

Совместимость со всеми сервисами и долгосрочная польза пока не проверены.

## Следующий шаг

Проверить с добровольцем, сможет ли он без подсказок начать на телефоне и вернуться в новом чате.

## Риски и запреты

Для обратной связи достаточно описать возникшую трудность без личных данных. Не прикладывать к публичным отчетам свои записи и переписку.

## История

31 декабря 2026 года опубликован [первый выпуск](https://github.com/dkomratov/personal-strategist/tree/v0.1.0) с двумя автономными файлами. Ревизия агента – `3bd3ee3`.
