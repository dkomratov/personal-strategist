# Personal Strategist · Release specifications / ТЗ выпусков

The original [spec](SPEC.md) and [русское ТЗ](SPEC.ru.md) set the privacy boundaries for every version. Each release adds a conversational method in both languages, an optional workbook chapter, a synthetic test and a published description. No personal data or model keys belong in this project. The list below is a plan. Check the installed version before relying on a feature.

Все режимы работают и в разговоре. Локальная тетрадь помогает организовать выводы без доступа к AI, облаку и чужим данным. Приемка каждой версии включает проверку предыдущих функций, русской и английской сборки, отказа и пропуска, примера и путей переноса. Пункты ниже – требования. Доступность определяется версией выпуска.

## 0.2 · Getting acquainted / Знакомство

- On a plain phone chat and on a file-capable host, establish language, pace, time, interaction style, permitted memory and tools. Distinguish observed capabilities from unknown ones. Produce a personal working agreement, a concrete next step, and a way back. Quick start must still skip setup.
- Тест. Без подключений получить посильный маршрут и способ продолжить. Для файлового режима уточнить личное место и проверить возможности без перебора файлов. В тетради выбор условий меняет план. Уметь вернуть результат из локального файла.

## 0.3 · Life history / Исследователь

- Build a timeline from authorized journal excerpts, scheduled time, old goals or a biographical interview. Include a prompt picker for chat, project and local users. Track provenance, coverage, reversals, exceptions and questions. Sample in bounded batches. Never infer actual attendance, silent periods or outcomes from a calendar alone.
- Тест. Два разных периода и повторяющаяся тема дают проверяемое сопоставление. Одна запись не доказывает закономерность. Поддержать интервью без архива и явный отказ от анализа.

## 0.4 · Mirror / Зеркало

- Explore seven tensions and four levels of directness. Separate evidence, hypotheses, alternatives and corrections. Offer a genuinely separate reading via an optional clean context with explicit consent. Never claim independence within the same context.
- Тест. Отклоненная догадка не становится выводом. Противоречие может остаться открытым. Сопоставление двух свидетельств показывает, что еще проверить.

## 0.5 · Future architect / Архитектор будущего

- Construct different versions of an ordinary day, including relationships, time, resources, energy, sacrifices, reversibility and a future-self interview. Compare several futures without prescribing a winner. Offer an optional visual brief and a small trial.
- Тест. Сравнить хотя бы два сценария, увидеть конфликт ресурсов, назвать цену выбора, собрать свой вариант и проверить гипотезу.

## 0.6 · Personal strategy / Личная стратегия

- Compose a first-person book, principles with exceptions, a printable one-page strategy and a navigable map from approved notes. Offer offline document export. A draft stays separate until reviewed.
- Тест. Пройти от качества к действию и результату. Не включать сырые архивы и чужие версии. Проверить визуализацию, печать и экспорт на вымышленном примере.

## 0.7 · Strategic advisor / Стратегический советник

- Compare a real opportunity with alternatives and keeping the status quo across values, identity, time, resources, relationships, energy, opportunity costs, reversibility and future fit. Capture expected results and revisit actual outcomes by date.
- Тест. Сохранить решение и допущения. Вернуться к нему без переписывания первоначальной оценки. Поддержать отказ и отсрочку.

## 0.8 · Follow-through / Сопровождение

- Design opt-in weekly, monthly, quarterly, half-year and annual reviews. Each has its own focus and expected output. Derive a next date, handle missed or paused reviews and allow an optional user-controlled calendar handoff. No unattended scheduling.
- Тест. Смена года и конец месяца, пропуск и пауза. Дата без часового пояса не должна молча создавать встречу или уведомлять кого-либо.

## 0.9 · Evolution / Эволюция

- Compare dated versions in the participant's own words. Show retained, changed and newly chosen priorities, unresolved discrepancies and the evidence behind each claim. Protect earlier versions and distinguish changed standards from failure.
- Тест. Сохранить две версии, экспортировать и открыть их в новой вкладке. Показать, что изменилось, что осталось и каких данных нет. Не вычислять оценку личности.

## 0.9.1 · Safer notes and chat transfer / Записи и перенос из чата

- Entry. Enter in a text field must never submit. Keep pasted text visible, explain the limit and block invalid saves. Test 400 characters, excessive input, line breaks and language changes.
- Corrections. Offer an explicit edit and a separate new version. Validate the entire linked history before committing edits. Prevent broken links and silent cascading deletes. Confirm deletion, allow cancellation and make even an empty archive downloadable. Earlier downloads remain outside the workbook.
- Start. Put the standalone download before both prompts. Preserve guided setup first and the short route second. On a partial read, stop and request the full guide.
- Transfer. A separate PS-DRAFT-1 message carries a single editable draft. Accept a file or pasted JSON. Never import approvals, links, identifiers or archive replacement instructions from chat. Show a preview before saving. Offer a reviewed excerpt for the return trip.
- Проверка. На двух языках пройти сценарии ошибочного ввода, изменения связанной записи, отмены удаления и удаления последней записи. Проверить ввод файла и текста из чата, отказ от ошибочного формата и повторное открытие PS-1. Прежние файлы должны читаться. Проверять на вымышленных данных без подключения личных источников.

## Release gate / Условия выпуска

Read the requested version and test behavior on synthetic entries. Check generated artifacts, locale parity, local links, security boundaries and the distribution manifest. Review the actual public diff. Tag only a verified commit. Recheck remote identity and release artifacts. A release is not evidence of long-term benefit or compatibility with every assistant.
