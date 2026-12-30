# Orion — AI Desktop Assistant

Source: https://github.com/ArjoGhosh12/ORION-Your-Personal-AI-Development-Assistant

What if interacting with a computer felt less like operating a machine and more like having a conversation?

I wanted to set a reminder or ask about a project without leaving my editor. I built Orion around a small voice interface that stays within reach on Windows.

The voice process uses faster-whisper for transcription and sends requests to a local FastAPI service. A router separates direct commands from questions that need Groq. SQLite holds local records. A Chroma index helps retrieve relevant pieces of code. Proposed changes can pass through an approval step before execution.

Windows speech grammar detects the wake phrase. The PySide6 interface includes a floating Dynamic Island and a dashboard. Edge TTS or local Windows speech reads replies. Registered project roots can supply code context through a local Chroma index. A custom ONNX wake detector still needs validation.

Say “Hey Orion” to give a command, open an application, navigate a browser, manage reminders or interrupt a spoken reply. The floating Dynamic Island shows activity. The dashboard gives a fuller view of the assistant and its tools.

Technology: Python · faster-whisper · Groq · SQLite · Chroma

Limitations and future work: I’d test a wider range of Windows applications. Small text can defeat optical character recognition, and some windows expose only part of their controls to automation.

Implementation: https://github.com/ArjoGhosh12/ORION-Your-Personal-AI-Development-Assistant/blob/HEAD/Readme.md
