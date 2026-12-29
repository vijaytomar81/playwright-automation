const FIXTURE_MODULE = "@framework/execution/fixtures";

function memberCall(node, objectName, propertyName) {
    return (
        node.type === "CallExpression" &&
        node.callee.type === "MemberExpression" &&
        node.callee.object.type === "Identifier" &&
        node.callee.object.name === objectName &&
        node.callee.property.type === "Identifier" &&
        node.callee.property.name === propertyName
    );
}

function propertyName(property) {
    if (property.type !== "Property") return undefined;
    if (property.key.type === "Identifier") return property.key.name;
    if (property.key.type === "Literal") return property.key.value;
    return undefined;
}

function hasProperty(objectExpression, name, valueCheck = () => true) {
    return (
        objectExpression.type === "ObjectExpression" &&
        objectExpression.properties.some(
            (property) => propertyName(property) === name && valueCheck(property.value)
        )
    );
}

function isResolvedCaseBrowser(node) {
    return (
        node?.type === "MemberExpression" &&
        node.property.type === "Identifier" &&
        node.property.name === "browser" &&
        node.object.type === "MemberExpression" &&
        node.object.property.type === "Identifier" &&
        node.object.property.name === "testInfo"
    );
}

export default {
    meta: {
        type: "problem",
        docs: { description: "Require the approved Phase 7 business test structure." },
        schema: [],
        messages: {
            fixtureImport: "Import test, expect, and getTestData from {{module}}.",
            getTestData:
                "Call getTestData(__filename, ...) to load the prepared business test data.",
            describe: "Wrap business tests in test.describe(...).",
            use: "Configure testCaseId with test.use(...) in each case scope.",
            browser:
                "Set browserName from the selected case's testInfo.browser in test.use(...).",
            testScope:
                "Each test() must be inside a test.describe() that configures testCaseId with test.use().",
            testFixtures:
                "Each business test callback must destructure testData and testCaseId fixtures.",
            nativeTest: "Register the journey with a native test() call."
        }
    },
    create(context) {
        const filename = context.filename.replaceAll("\\", "/");
        if (!filename.includes("/automationLayer/tests/")) return {};
        const imports = [];
        const calls = [];

        return {
            ImportDeclaration(node) {
                imports.push(node);
            },
            CallExpression(node) {
                calls.push(node);
            },
            "Program:exit"(program) {
                const importedNames = new Set(
                    imports
                        .filter((declaration) => declaration.source.value === FIXTURE_MODULE)
                        .flatMap((declaration) =>
                            declaration.specifiers
                                .filter((specifier) => specifier.type === "ImportSpecifier")
                                .map((specifier) => specifier.imported.name)
                        )
                );
                if (!["test", "expect", "getTestData"].every((name) => importedNames.has(name))) {
                    context.report({
                        node: program,
                        messageId: "fixtureImport",
                        data: { module: FIXTURE_MODULE }
                    });
                }

                if (
                    !calls.some(
                        (call) =>
                            call.callee.type === "Identifier" &&
                            call.callee.name === "getTestData" &&
                            call.arguments[0]?.type === "Identifier" &&
                            call.arguments[0].name === "__filename"
                    )
                ) {
                    context.report({ node: program, messageId: "getTestData" });
                }
                if (!calls.some((call) => memberCall(call, "test", "describe"))) {
                    context.report({ node: program, messageId: "describe" });
                }
                if (
                    !calls.some(
                        (call) =>
                            memberCall(call, "test", "use") &&
                            call.arguments.some(
                                (argument) =>
                                    argument.type === "ObjectExpression" &&
                                    argument.properties.some(
                                        (property) =>
                                            property.type === "Property" &&
                                            ((property.key.type === "Identifier" &&
                                                property.key.name === "testCaseId") ||
                                                (property.key.type === "Literal" &&
                                                    property.key.value === "testCaseId"))
                                    )
                            )
                    )
                ) {
                    context.report({ node: program, messageId: "use" });
                }
                const testCalls = calls.filter(
                    (call) => call.callee.type === "Identifier" && call.callee.name === "test"
                );
                if (testCalls.length === 0) {
                    context.report({ node: program, messageId: "nativeTest" });
                }
                for (const testCall of testCalls) {
                    const callback = testCall.arguments.find(
                        (argument) =>
                            argument.type === "ArrowFunctionExpression" ||
                            argument.type === "FunctionExpression"
                    );
                    const fixtureNames = new Set(
                        callback?.params[0]?.type === "ObjectPattern"
                            ? callback.params[0].properties
                                  .filter((property) => property.type === "Property")
                                  .map((property) =>
                                      property.key.type === "Identifier"
                                          ? property.key.name
                                          : undefined
                                  )
                            : []
                    );
                    if (!fixtureNames.has("testData") || !fixtureNames.has("testCaseId")) {
                        context.report({ node: testCall, messageId: "testFixtures" });
                    }

                    const enclosingDescribe = calls
                        .filter(
                            (call) =>
                                memberCall(call, "test", "describe") &&
                                call.range[0] <= testCall.range[0] &&
                                call.range[1] >= testCall.range[1]
                        )
                        .sort(
                            (left, right) =>
                                left.range[1] - left.range[0] - (right.range[1] - right.range[0])
                        )[0];
                    const configuredInScope =
                        enclosingDescribe !== undefined &&
                        calls.some(
                            (call) =>
                                memberCall(call, "test", "use") &&
                                call.range[0] >= enclosingDescribe.range[0] &&
                                call.range[1] <= enclosingDescribe.range[1] &&
                                call.arguments.some((argument) =>
                                    hasProperty(argument, "testCaseId")
                                )
                        );
                    if (!configuredInScope) {
                        context.report({ node: testCall, messageId: "testScope" });
                    }

                    const browserConfiguredInScope =
                        enclosingDescribe !== undefined &&
                        calls.some(
                            (call) =>
                                memberCall(call, "test", "use") &&
                                call.range[0] >= enclosingDescribe.range[0] &&
                                call.range[1] <= enclosingDescribe.range[1] &&
                                call.arguments.some((argument) =>
                                    hasProperty(
                                        argument,
                                        "browserName",
                                        isResolvedCaseBrowser
                                    )
                                )
                        );
                    if (!browserConfiguredInScope) {
                        context.report({ node: testCall, messageId: "browser" });
                    }
                }
            }
        };
    }
};
