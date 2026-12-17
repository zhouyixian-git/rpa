import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "A leave question reads the playbook and does not measure reply length.",
  async test(t) {
    await t.send("请用 read_playbook 查询请假流程，只返回手册里的负责人和下一步。");
    t.succeeded();
    t.calledTool("read_playbook");
    t.notCalledTool("check_reply_length");
  },
});
