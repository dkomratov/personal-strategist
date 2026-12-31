# 0001 · A portable interview / Переносимое интервью

**Decision.** One set of instructions per language, with three parts each. Keep the interaction protocol, guided conversation and workbook in the [skill](../../skills/strategy-session/SKILL.md). Generate two standalone Markdown files deterministically with the license. The reader may use a chat, register the skill or stage a private pair of files. Only the last option needs local setup. Every session remains under the participant's control.

**Alternatives.** A hosted service would concentrate personal data and require account management. A single provider plugin would limit access for readers with another assistant. Splitting a chat edition across many links would rely on browsing. A plain-text export works in a fresh chat that can receive the whole guide, subject to model limits.

**Consequences.** No automatic persistence, connector privileges, protected vault or guaranteed model behavior. Confirm the participant's own description before comparison. Keep access decisions out of the handoff. Tests can check formatting, selection of sources for the build and setup safeguards. Observation and human review remain necessary for interview quality.

**Rollback.** Keep previous private notes. Replace the guide with a known tagged version in a fresh directory. If the skill is unavailable, share only that release's standalone file and a reviewed handoff.

## Решение

Для каждого языка есть три исходные главы – границы работы, разговор и результаты. Они входят в навык и собираются в один документ с лицензией. Можно остаться в чате, установить навык или создать личную папку. Вынесенная в отдельный файл запись позволяет сменить ассистента.

Свой сервер потребовал бы хранения чужих данных. Плагин только одной платформы сузил бы аудиторию. Цепочка ссылок требует доступа в интернет на каждом этапе. Поэтому для чата выбран единый файл, который должен помещаться в контекст модели.

Автоматического запоминания и подключения к аккаунтам нет. Сравнение доступно после сверки своего описания и согласия. Разрешения на источники остаются за пределами переносимой записи. Проверки сборки и установки дополняются наблюдением за диалогом.

Если новая версия не подходит, сохрани личные заметки и вернись к прежнему выпуску в другой папке. Если навык недоступен, используй один файл соответствующего выпуска и проверенную запись.
