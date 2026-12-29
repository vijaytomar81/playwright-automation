const HELPER_FILE = "/frameworkLayer/execution/fixtures/reporting-fields.ts";

export default {
    meta: {
        type: "problem",
        docs: { description: "Require the reporting field helper for native attachments." },
        schema: [],
        messages: {
            helper: "Use attachReportingField(s) from @framework/execution/fixtures for reporting attachments."
        }
    },
    create(context) {
        const filename = context.filename.replaceAll("\\", "/");
        if (filename.endsWith(HELPER_FILE) || filename.includes("/frameworkTests/reporting/")) {
            return {};
        }

        return {
            CallExpression(node) {
                if (
                    node.callee.type === "MemberExpression" &&
                    node.callee.property.type === "Identifier" &&
                    node.callee.property.name === "attach"
                ) {
                    context.report({ node, messageId: "helper" });
                }
            }
        };
    }
};
