import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  description: "飞书数字员工。默认用中文回复，并在需要时查阅内部手册。",
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
});
