import type { Rule } from "eslint";

const bannedWords = new Set(["retry", "retries", "retrying", "retried", "backoff"]);

const wordsOf = (name: string): string[] =>
  name
    .split(/(?=[A-Z])|[^A-Za-z]+/)
    .filter((w) => w !== "")
    .map((w) => w.toLowerCase());

const namesRepeat = (name: string): boolean => wordsOf(name).some((w) => bannedWords.has(w));

const loopTypes = new Set(["ForStatement", "WhileStatement", "DoWhileStatement"]);

export const noAutomaticRepeat: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Bans automatic retries. Find the cause instead." },
    messages: {
      name: "[no-retry] '{{name}}' names a retry. Find the cause; never retry, wait or poll.",
      loop: "[no-retry] A loop that awaits inside try/catch is a retry. Find the cause; never retry, wait or poll.",
    },
    schema: [],
  },
  create(context) {
    return {
      Identifier(node) {
        if (namesRepeat(node.name)) {
          context.report({ node, messageId: "name", data: { name: node.name } });
        }
      },
      ImportDeclaration(node) {
        const source = String(node.source.value);
        if (!source.startsWith(".") && namesRepeat(source)) {
          context.report({ node, messageId: "name", data: { name: source } });
        }
      },
      AwaitExpression(node) {
        const ancestors = context.sourceCode.getAncestors(node);
        const tryIndex = ancestors.findLastIndex((a) => a.type === "TryStatement" && a.handler !== null);
        if (tryIndex === -1) return;
        if (ancestors.slice(0, tryIndex).some((a) => loopTypes.has(a.type))) {
          context.report({ node, messageId: "loop" });
        }
      },
    };
  },
};
