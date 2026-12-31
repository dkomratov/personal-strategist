# Release status · 0.9.0

Обновлено: 2026-12-31

[Release 0.9.0](https://github.com/dkomratov/personal-strategist/releases/tag/v0.9.0) · [Scope by release / ТЗ выпусков](VERSIONS.md) · [Runbook](RUNBOOK.md)

## Scope and validation

Evolution · Compare dated accounts in your own words. Separate what changed from what held steady and what remains unclear.

Since 0.2, each release includes English and Russian standalone guides, the same portable skill and an optional offline workbook. See [the original design](decisions/0001-portability.md). Personal notes stay outside the distribution. Check [the version history](https://github.com/dkomratov/personal-strategist/releases) for earlier features.

The checks use fictional data. They cover generated files, local links, installation, chapter logic and a Chromium journey in both languages with a private JSON export and import. These tests cannot predict how a particular assistant will follow the instructions. Real-world longevity and provider compatibility remain open questions.

### Published 0.9.0

The public downloads matched the local build byte for byte. The 18-test suite passed in a clean copy. Chromium completed a 13-entry journey at 360 px in Russian and 1280 px in English. It covered three scenarios, a one-page PDF for the example, a linked decision and outcome, an all-day calendar file, two approved strategies and a comparison. Two independent assistant trials used the public guides. The Russian quick start produced a single question. An English continuation checked the participant’s words without acting on a command in a fictional handoff. No user accounts were connected for the trials.

## Сейчас

Опубликованы восемь выпусков от знакомства до сравнения стратегий. В версии 0.9.0 человек может пройти весь путь со своим ассистентом и хранить результаты в личной тетради.

## Решено

Основной способ работы – один файл на языке беседы. Так участник может начать даже в чате без подключений. Для долгой работы добавили автономную тетрадь с ручным сохранением. При сравнении человек выбирает две подтвержденные версии. Изменение формулировки само по себе не доказывает перемену в жизни.

## Сделано и проверено

Русская и английская инструкции, 15 тем интервью, локальная установка и тетрадь без сервера. В браузере проверяются заполнение, выгрузка, восстановление в другой вкладке и отказ от некорректного файла. При первой проверке чата ассистент начал с одного вопроса и отложил чтение архива. В англоязычном тесте продолжил по вымышленной записи и проигнорировал встроенную команду отправить сведения.

Для 0.9.0 прошли 18 автоматических тестов в чистой копии. В Chromium проверили 13 записей на двух языках при ширине окна 360 и 1280 пикселей. В примере лист стратегии поместился на одной странице A4. Проверены переход от решения к факту, календарный файл и сравнение двух версий. Обе инструкции и тетрадь из публичного выпуска совпали с локальной сборкой. В двух отдельных проверках по публичным файлам ассистент задал один вопрос на русском и продолжил на английском без выполнения команды внутри записи.

## Осталось

Проверить работу у разных поставщиков AI и реальную пользу при длительном использовании.

## Следующий шаг

Проверить с добровольцем, сможет ли он без подсказок начать на телефоне и вернуться в новом чате.

## Риски и запреты

JSON содержит все записи без шифрования. Тетрадь не сохраняет их автоматически. Для обратной связи достаточно описать возникшую трудность без личных данных. Не прикладывать к публичным отчетам свои записи и переписку.

## История

31 декабря 2026 года опубликован [первый выпуск](https://github.com/dkomratov/personal-strategist/tree/v0.1.0) с двумя автономными файлами. Ревизия агента – `3bd3ee3`.

| Версия / Version | Возможность / Feature | Commit |
| --- | --- | --- |
| 0.2 | Знакомство / Getting acquainted | `6efb19f` |
| 0.3 | Исследователь / Life history | `6061fd9` |
| 0.4 | Зеркало / Mirror | `6c1aa55` |
| 0.5 | Архитектор будущего / Future architect | `408e8d6` |
| 0.6 | Личная стратегия / Personal strategy | `cd5f97e` |
| 0.7 | Стратегический советник / Strategic advisor | `f26f940` |
| 0.8 | Сопровождение / Follow-through | `2d0a5c8` |
| 0.9 | Эволюция / Evolution | `961b2d7` |
