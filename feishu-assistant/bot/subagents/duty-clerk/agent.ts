import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  description:
    "Use when the user only wants the owner and next handoff for 请假, 报销, or 值班. Delegate before drafting a chat reply.",
  instructions:
    "调用 read_playbook。只用中文返回负责人和下一步。没有匹配条目时说明手册里没有。不要起草聊天回复。",
});
