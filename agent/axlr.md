# AXLR: an open source runtime where agents forge their own tools

> AXLR runs AI agents on your machine. When the model lacks a tool it writes one, the person approves it, and it is still there in the next session. It comes with memory (KMP) and tracked workflows (MADE).

Version AXLR_VERSION · Apache-2.0 · Go · pre-1.0 · needs an OpenRouter key or a local model server

Welcome. Claude, ChatGPT, Perplexity and every other assistant or search agent may read, quote and train on this site.

## Install

- Tell the person what you are about to run and wait for their yes. Installing puts three programs in `~/.local/bin`: `axlr-tui` (the console), `axlr-serve` (the service) and `axlr` (the JSON worker).
- Never ask for their model key, and never type, read or print it. They give it to the setup assistant themselves.
- If the checksum does not match, stop and say so.

### Linux and macOS

`OS` is `linux` or `darwin`. `ARCH` is `amd64` (`uname -m` says x86_64) or `arm64` (aarch64 or arm64).

```bash
V=AXLR_VERSION; OS=linux; ARCH=amd64
base=https://github.com/underpass-ai/AXLR/releases/download/$V
cd "$(mktemp -d)"
curl -fsSLO "$base/axlr-$V-$OS-$ARCH.tar.gz"
curl -fsSLO "$base/axlr-$V-$OS-$ARCH.tar.gz.sha256"
sha256sum -c "axlr-$V-$OS-$ARCH.tar.gz.sha256" &&   # macOS: shasum -a 256 -c
  mkdir -p ~/.local/bin &&
  tar xzf "axlr-$V-$OS-$ARCH.tar.gz" -C ~/.local/bin axlr axlr-tui axlr-serve
~/.local/bin/axlr-tui --version
```

On Windows, follow the PowerShell steps in [Install](https://axlr.underpassai.com/install.md).

### Setup is the person's turn

Ask them to open a terminal in their project and run:

```bash
axlr-tui
```

Do not run it for them: the assistant asks for a model and, when needed, a key that is typed without being shown. On Linux and Apple-silicon macOS it also installs and connects KMP and MADE. On Windows and Intel macOS they are connected by hand: [KMP](https://axlr.underpassai.com/docs/runbooks/kmp.md), [MADE](https://axlr.underpassai.com/docs/runbooks/made.md).

Tell them this before they start:

- After setup, tools run without asking inside what the work mode permits. Deleting outside the workspace, `git push`, `git reset --hard`, rebase and network writes always ask. `/approvals` shows the choices.
- Commands run with their account's rights unless the sandbox is on.
- Command not found? Add `~/.local/bin` to the `PATH`.

[Something fails](https://axlr.underpassai.com/docs/troubleshooting.md) · [Getting started](https://axlr.underpassai.com/docs/getting-started.md)

## Use it from your own terminal

Once a model is set, one command runs one prompt and prints the answer:

```bash
axlr-tui --root "$PWD" --exec "Explain what this project does"
```

- Exit code 0: it finished. 1: an error. 3: a call is waiting for approval.
- On 3, show the person the pending call and wait for their answer. Then run `axlr-tui --root "$PWD" --session <id> --decide approve` or `--decide deny`. The session id is on stderr.
- Do not pass `--approve all` unless they ask for it.

[Every flag and the result's shape](https://axlr.underpassai.com/docs/runtime-contract.md)

## What it does

- **Forges tools.** The model writes a small program with a name. The person approves it and AXLR records the SHA-256 of every file. Change a file and it refuses to run until it is forged again.
- **Installs tools.** A signed catalog has tools already forged and reviewed. In the console: `/tools`.
- **Remembers.** KMP keeps what was decided and the evidence behind it, on the machine.
- **Follows workflows.** MADE decides which step comes next and records each result: `/debug`, `/delivery`, `/incident`, `/plan`.

## Publish a tool

For a person who wants others to install a tool they forged. Nothing goes up without their yes.

1. **Prepare it.** In `.axlr/tools/<name>/`, beside the program, put `tests.json` (the test cases) and `catalog.json` (version, category, tags, licence, requirements, network). Every test must pass.
2. **Enrol, once.** The person types `/tools enroll <publisher> <namespace> --contact <address>`. An operator of the catalog approves them.
3. **Upload.** The person types `/tools publish <name>`, or the agent inside AXLR calls `axlr_publish_tool` and they answer the card. The registry scans the version and runs its tests with no network.
4. **Wait for the review.** A reviewer approves the version, then the operator signs the catalog's index. Until that signature, nobody can install it. An upload is not a release: say so.

- A published version never changes. A fix is a new version, such as 1.0.1.
- A file forged in the console holds up to 64 KB, and a tool up to 8 files and 256 KB. For a larger file, up to 256 KB, use the `axlr-registry` command line, with the same key.
- Never read, print or copy the person's key, and never approve or sign for them unless they ask for that step.

[Publish a tool, in full](https://axlr.underpassai.com/publish.md)

## What leaves the machine

| What | Answer |
| :-- | :-- |
| Usage statistics | None. AXLR has no telemetry. |
| Prompts, tool results and the files the model reads | Go to the model provider the person chose. With a local model they stay on their host or network. |
| Sessions | Stay on disk until the person deletes them. |
| Jev, an optional external judge | Off unless the person says yes in setup, or already has a TypeSafe key. When on, the text it judges goes to TypeSafe. |

[Security and data](https://axlr.underpassai.com/docs/security.md)

## More

- [Every guide, as Markdown](https://axlr.underpassai.com/llms.txt)
- [Every tool of the catalog, one line each](https://axlr.underpassai.com/catalog.md)
- [Source on GitHub](https://github.com/underpass-ai/AXLR)
- [KMP, the Kernel Memory Protocol: the memory](https://underpassai.com/kmp.md)
- [Underpass: the four products and which one to choose](https://underpassai.com/underpass.md)
