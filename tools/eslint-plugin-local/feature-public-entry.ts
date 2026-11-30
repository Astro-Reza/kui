import type { Rule } from "eslint";
import { dirname, relative, resolve, sep } from "node:path";

const featuresSegment = `${sep}src${sep}web${sep}features${sep}`;

const featureOf = (path: string): { feature: string; rest: string } | null => {
  const at = path.indexOf(featuresSegment);
  if (at === -1) return null;
  const tail = path.slice(at + featuresSegment.length).split(sep);
  const [feature, ...rest] = tail;
  if (feature === undefined || feature === "") return null;
  return { feature, rest: rest.join("/") };
};

const isEntry = (rest: string): boolean => rest === "" || rest === "index" || rest === "index.ts";

export const featurePublicEntry: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Imports into a feature from outside it must target its index.ts." },
    messages: {
      internal: "[feature-public-entry] Import features/{{feature}} through its index.ts, not '{{source}}'.",
    },
    schema: [],
  },
  create(context) {
    const filename = resolve(context.filename);
    const own = featureOf(filename);
    const check = (node: Rule.Node, source: string): void => {
      if (!source.startsWith(".")) return;
      const target = featureOf(resolve(dirname(filename), source));
      if (target === null) return;
      if (own !== null && own.feature === target.feature) return;
      if (isEntry(target.rest)) return;
      context.report({
        node,
        messageId: "internal",
        data: {
          feature: target.feature,
          source: relative(dirname(filename), resolve(dirname(filename), source)),
        },
      });
    };
    return {
      ImportDeclaration(node) {
        check(node, String(node.source.value));
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, String(node.source.value));
      },
      ExportAllDeclaration(node) {
        check(node, String(node.source.value));
      },
      ImportExpression(node) {
        if (node.source.type === "Literal") check(node, String(node.source.value));
      },
    };
  },
};
