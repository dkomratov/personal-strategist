# Personal Strategist

**[Читать по-русски](README.ru.md)** · [One-file edition](START.md) · [A complete example](examples/alex.md) · [MIT](LICENSE)

Imagine reaching every goal you set this year. **Would you like the person you became along the way?**

Personal Strategist gives your own AI assistant a way to interview you about that question. Start with a moment you care about. Find a quality you want to practice, decide where to make room for it, and try one small change. You can start with ten minutes and an empty chat.

![A mountain trail connecting three questions. Who am I? Who do I want to be? What will I try?](assets/route.svg)

## Send this to your assistant

```text
Run a personal strategy session with me using https://github.com/dkomratov/personal-strategist
Read START.md in full. Begin with a short conversation in English. Ask one question at a time and wait for my answer. For now, use this chat only. Tell me if you cannot read the file.
```

**Can't open GitHub in your chat?** [Open the plain text](https://raw.githubusercontent.com/dkomratov/personal-strategist/main/START.md). Attach the file or paste it in full into a private chat and ask to begin. It contains everything the facilitator needs. No install, diary or calendar connection required.

## What a conversation feels like

“Spend more time with the kids” has been on your list for years. Your assistant asks about a moment you hate missing. It turns out your child starts telling you the good stuff on the drive home from school, just as you reach the second traffic light. By dinner, all you get is “fine.”

Now there's a choice you can explore. What happens at the workshop in the half hour before you need to leave? Who decides when to schedule customer calls? What would be worth trying for two weeks?

[Alex and the second traffic light](examples/alex.md) follows a fictional participant through a conversation, a mistaken interpretation, a correction and a comparison with three records. See the experiment, a short first-person book and the decision Alex comes back to in September.

## Pick your pace

| Time | Where to begin | What you can take away |
| --- | --- | --- |
| 10–15 minutes | One recent episode | A quality in your own words and a small experiment or open question |
| A few conversations | Five blocks at your pace | A one-page strategy and a way to test it |
| As long as you like | Explore 15 topics in depth, revisiting any of them | Principles, a picture of the future, goals, a decision history and your own narrative |

The five blocks can be combined, skipped or revisited.

1. **A portrait in your words.** Tell your story and choose the turning points. Later, if you wish, compare it with records you select.
2. **What matters.** Consider the things you want, your constraints and the trade-offs you would make.
3. **Character in daily life.** Explore relationships, meaningful work and what money might make possible.
4. **A life that fits.** Imagine an ordinary day years from now and a principle that would help today.
5. **Decisions and follow-through.** Try a small action. Review the effect, the cost and whether you want to continue.

Bring a real decision if one is on your mind. You can correct the assistant, pass on a question or stop. Add numbers only where they help you make a choice.

## Pick up tomorrow, even in a new chat

Before pausing, ask for a short handoff. Check your wording, keep tentative interpretations separate from decisions and remove anything you want to leave in the conversation. Save the note privately.

Give your next assistant the playbook and your handoff. Ask to pick up where you left off. Earlier permissions to consult sources do not transfer. If you lost the note, start with one line you remember.

## Bringing in records

Describe yourself first. After you have checked that account, the assistant can offer a comparison. Pick a specific question and the smallest sample that could help.

| You have | You could share | What the evidence cannot establish |
| --- | --- | --- |
| A calendar | Selected events from a named week, with names removed | Whether the meetings took place |
| A journal, Obsidian vault, Notion or documents | One redacted passage or one chosen note | Whether one incident represents a pattern |
| Tasks or old plans | A short list showing what happened to each item | Whether dropping a goal was a mistake |

This project operates no backend, analytics or account connections. Your assistant may use an existing authorized read tool within your agreed scope. Otherwise paste an excerpt. Opening a link grants no access to your computer.

**Keep personal material private.** Use a private chat and check your provider's data practices. Leave out passwords, other people's messages and complete archives. Keep personal notes out of the repository, public issues and bug reports. This is a reflection and planning tool. It cannot replace professional care.

## Set it up for reuse

If your assistant has file tools, try this separate request.

```text
Set up Personal Strategist for me in English from https://github.com/dkomratov/personal-strategist
Read AGENTS.md. Check your capabilities without browsing my personal files. Recommend a setup and confirm where private notes should go. Preserve existing data. Verify the setup and explain how I can resume tomorrow.
```

- **Chat.** Use the [single file](START.md). You can also supply it as project instructions if your host's limits allow.
- **Skill-aware assistant.** Copy the entire [strategy-session folder](skills/strategy-session), including its references. Registration depends on your host.
- **Local files with Python 3.10+.** [Download the source](https://github.com/dkomratov/personal-strategist/archive/refs/heads/main.zip), extract it, inspect the code and run these commands from the repository root. This example uses a macOS or Linux shell and a new private destination outside version control.

```bash
python3 tools/setup.py "$HOME/MyStrategy" --lang en
python3 tools/setup.py "$HOME/MyStrategy" --lang en --check
```

You get an English `START.md` and a private place for your `HANDOFF.md`. The utility does not configure a provider or modify existing directories. Supply the instructions and any reviewed handoff to your assistant. For an update, prepare a fresh directory and transfer only your reviewed personal note. [Installation and recovery guide](docs/RUNBOOK.md).

## About this release

Version 0.1.0. Behavior varies by assistant. If something doesn't work, describe the step you got stuck on and use a fictional example. GitHub issues are public.

[Product specification](docs/SPEC.md) · [Design decision](docs/decisions/0001-portability.md) · [Validation status](docs/STATE.md) · [MIT license](LICENSE)
