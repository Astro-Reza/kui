import type { Rule } from "eslint";
import type { Node, Program } from "estree";

const guards = new Set(["adminAction", "volunteerAction"]);

const isUseServer = (node: Node): boolean =>
  node.type === "ExpressionStatement" &&
  node.expression.type === "Literal" &&
  node.expression.value === "use server";

const isGuardCall = (node: Node | null | undefined): boolean =>
  node?.type === "CallExpression" && node.callee.type === "Identifier" && guards.has(node.callee.name);

const fileUsesServer = (program: Program): boolean => {
  for (const statement of program.body) {
    if (isUseServer(statement)) return true;
    if (!(statement.type === "ExpressionStatement" && "directive" in statement)) return false;
  }
  return false;
};

export const actionThroughGuard: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "INV-S1: every Server Action goes through adminAction or volunteerAction." },
    messages: {
      export:
        '[action-through-guard] A "use server" export must be adminAction(...) or volunteerAction(...) (INV-S1).',
      inline:
        '[action-through-guard] Inline "use server" functions are not allowed; export the action through adminAction or volunteerAction (INV-S1).',
    },
    schema: [],
  },
  create(context) {
    let serverFile = false;
    return {
      Program(node) {
        serverFile = fileUsesServer(node);
      },
      "FunctionDeclaration > BlockStatement > ExpressionStatement, FunctionExpression > BlockStatement > ExpressionStatement, ArrowFunctionExpression > BlockStatement > ExpressionStatement"(
        node: Node,
      ) {
        if (isUseServer(node)) {
          context.report({ node, messageId: "inline" });
        }
      },
      ExportDefaultDeclaration(node) {
        if (serverFile && !isGuardCall(node.declaration as Node)) {
          context.report({ node, messageId: "export" });
        }
      },
      ExportAllDeclaration(node) {
        if (serverFile) context.report({ node, messageId: "export" });
      },
      ExportNamedDeclaration(node) {
        if (!serverFile) return;
        if ("exportKind" in node && node.exportKind === "type") return;
        const declaration = node.declaration;
        const guarded =
          declaration?.type === "VariableDeclaration" &&
          declaration.kind === "const" &&
          declaration.declarations.every((d) => isGuardCall(d.init));
        if (!guarded) context.report({ node, messageId: "export" });
      },
    };
  },
};
