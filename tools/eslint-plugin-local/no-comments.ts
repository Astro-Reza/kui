import type { Rule } from "eslint";

export const noComments: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Bans every comment. Names and tests carry the meaning." },
    messages: { comment: "[no-comments] Comments are not allowed." },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc ?? { line: 1, column: 0 }, messageId: "comment" });
        }
      },
    };
  },
};
