module.exports = {
    forbidden: [
        {
            name: "no-circular-dependencies",
            severity: "error",
            from: {},
            to: {
                circular: true
            }
        },
        {
            name: "no-unresolved-dependencies",
            severity: "error",
            from: {},
            to: {
                couldNotResolve: true
            }
        }
    ],
    options: {
        doNotFollow: {
            path: "node_modules"
        },
        exclude: {
            path: "(^|/)(node_modules|dist|build|coverage|test-results|playwright-run-staging|playwright-report|blob-report|allure-results|allure-report|evidence-reports|custom-test-reports|common-job|reports)(/|$)"
        },
        tsConfig: {
            fileName: "tsconfig.json"
        },
        tsPreCompilationDeps: true,
        enhancedResolveOptions: {
            exportsFields: ["exports"],
            conditionNames: ["import", "require", "node", "default"]
        }
    }
};
