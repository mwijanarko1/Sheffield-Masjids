import { definePlugin, defineRule, type ESTree } from "@oxlint/plugins";

const longDash = /[\u2013\u2014]|&(?:[mn]dash|#0*821[12]|#x0*201[34]);/iu;

export default definePlugin({
  meta: { name: "blog-style" },
  rules: {
    "no-em-en-dash": defineRule({
      meta: {
        type: "suggestion",
        messages: {
          longDash: "Use a comma, full stop or 'to' for a range instead of an em or en dash in blog copy.",
        },
      },
      createOnce(context) {
        function check(node: ESTree.Node, text: string) {
          if (longDash.test(text)) {
            context.report({ node, messageId: "longDash" });
          }
        }

        return {
          JSXText(node) {
            check(node, node.value);
          },
          Literal(node) {
            check(node, String(node.value));
          },
          TemplateElement(node) {
            check(node, node.value.cooked ?? node.value.raw);
          },
        };
      },
    }),
  },
});
