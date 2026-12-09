---
name: study-helper
description: Set up and launch the local Study Helper dashboard on macOS or Windows, or study university course materials with lecture summaries, slide analysis, notes, quizzes, and flashcards.
---

# Study Helper

## Set up and launch Study Helper

1. Use the directory containing this `SKILL.md` as the application directory. `launch_study_helper.py`, the dashboard, and analysis scripts are bundled alongside it. Run setup in a writable copy of that entire directory if the installed copy is read-only. Use Python 3.9 or newer. If absent, install Python using the supported package manager on the user's computer.
2. From that project run `python3 -u launch_study_helper.py` on macOS or `py -3 -u launch_study_helper.py` on Windows. Use this launcher for normal startup. It checks dependencies, installs missing tools, prepares models, starts Ollama if needed, and launches the web panel. Use `--check` for diagnostics or `--setup-only` for setup without opening the panel. Rerun after any recoverable setup failure to reuse files already downloaded.
3. Keep the course folder unset unless the user supplied it. Open the dashboard and verify that it responds. Let the user pick the folder in the panel. Report any unavailable dependencies separately from dashboard status.

### Ollama and Whisper setup

- Reuse a working Ollama server at `http://127.0.0.1:11434`. If Ollama is missing, install the native app through the launcher. Its installers are Homebrew's `ollama-app` cask on macOS and `Ollama.Ollama` from WinGet on Windows. If the package manager is unavailable, use Ollama's official download page.
- On macOS open **Ollama.app** on the user's desktop when the service is down. On Windows reuse the background service or start `ollama serve` if needed. If a server started by this session fails because Metal is unavailable, stop that instance and open the native app. Leave unrelated user-owned processes alone.
- Download the local vision model `qwen3.5:4b` using `ollama pull qwen3.5:4b` if the launcher reports it missing, unless the user selected another vision model. Verify an actual generation response before reporting Ollama ready. Listing models alone only proves that the service responds.
- Let the launcher install FFmpeg, Poppler and whisper.cpp, download and verify the multilingual Whisper base model, and pass the model path to the panel. Course setup does not require the user to enter a Whisper path. If installation is blocked, report the specific missing tool and use the working parts of the dashboard.

| Task | Instructions |
|---|---|
| Summarize a lecture from video, audio, captions or a transcript | [Lectures](references/lectures.md) |
| Review PDF or PPTX slides, or reconcile them with a lecture | [Slides](references/slides.md) |
| Create, find, update or organize notes | [Notes](references/notes.md) |
| Make a quiz, flashcards, exercises or a review session | [Study](references/study.md) |

Read the references relevant to the request. When both video and slides are provided, organize the result by topic and connect the matching sources.

## Language and evidence

- Honor the requested output language. Otherwise infer it from the main language of the source. Ask which language to use if the source is mixed or unclear. Apply the same choice to summaries, headings, questions and answers. Retain original technical terms where useful.
- Cite key definitions, formulas, examples and discrepancies with verified locations, such as `Lecture 3, 00:14:20`, `Deck 3, slide 12`, or `Handout, p. 8`.
- Label gaps, conflicting evidence and added explanations. Attribute assessment requirements to the instructor when stated in the material.
- Work from the available sources and name the specific missing material if it affects the result.
