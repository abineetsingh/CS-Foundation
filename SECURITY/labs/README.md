# Course Lab Workspace

Hands-on lessons use a disposable PortSwigger Web Security Academy instance, a course-owned loopback sandbox, or a synthetic code/design microscope created solely for the lesson. Phase 8 AI labs are deterministic browser simulations with synthetic data: they do not require provider API keys or live models. Follow [../LABS.md](../LABS.md) for authorization, stop, repair, evidence, and cleanup rules.

## Local observation server

Lesson 02 uses a non-vulnerable loopback server to practice scope discipline:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory .
curl --fail http://127.0.0.1:8765/
# Stop with Ctrl-C.
```

Permitted target: exactly `http://127.0.0.1:8765/`. No other host is part of this exercise.
