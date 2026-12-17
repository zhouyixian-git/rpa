import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

type PlaybookEntry = {
  id: string;
  title: string;
  keywords: readonly string[];
  owner: string;
  nextStep: string;
};

const PLAYBOOK: readonly PlaybookEntry[] = [
  {
    id: "leave",
    title: "请假",
    keywords: ["请假", "休假", "leave"],
    owner: "直属主管",
    nextStep: "在飞书审批提交请假单，写明开始日期、结束日期和代理人。",
  },
  {
    id: "expense",
    title: "报销",
    keywords: ["报销", "发票", "expense"],
    owner: "财务",
    nextStep: "在飞书审批提交报销单，附上发票和费用说明。",
  },
  {
    id: "oncall",
    title: "值班",
    keywords: ["值班", "oncall", "on-call"],
    owner: "值班负责人",
    nextStep: "在值班群说明时间范围和联系人，再交给下一班。",
  },
];

type PlaybookMatch = {
  id: string;
  title: string;
  owner: string;
  nextStep: string;
};

function matches(entry: PlaybookEntry, topic: string): boolean {
  const needle = topic.trim().toLowerCase();
  if (needle.length === 0) {
    return false;
  }
  const haystack = [entry.id, entry.title, ...entry.keywords].map((part) =>
    part.toLowerCase(),
  );
  return haystack.some(
    (part) => part.includes(needle) || needle.includes(part),
  );
}

export default defineTool({
  description:
    "Read the built-in handbook for 请假, 报销, or 值班. Returns the owner and next step. Read-only.",
  inputSchema: z.object({
    topic: z.string().describe("Topic keyword, for example 请假, 报销, or 值班."),
  }),
  effect: "read",
  async execute({ topic }) {
    const matchesFound: PlaybookMatch[] = PLAYBOOK.filter((entry) =>
      matches(entry, topic),
    ).map((entry) => ({
      id: entry.id,
      title: entry.title,
      owner: entry.owner,
      nextStep: entry.nextStep,
    }));
    return { topic, matches: matchesFound };
  },
});
