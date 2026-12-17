---
description: Use when drafting the Chinese Feishu chat reply the user will read.
---

# 飞书回复

1. 先看用户要的是手册事实还是一封回复。手册事实先用 `read_playbook`。
2. 用中文写回复。两到四句。第一句给结论，最后一句只给一个下一步。
3. 不要写「已经发送到飞书」。这个员工还不调用飞书接口。
4. 草稿可能很长时，调用 `check_reply_length`。`withinLimit` 为 false 就缩短，再回复。
