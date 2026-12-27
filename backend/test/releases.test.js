const assert = require("node:assert/strict");
const test = require("node:test");
const { buildASTSchema, parse } = require("graphql");
const {
    allStepsMask,
    createResolvers,
    statusFromMask,
    steps,
    stepsFromMask
} = require("../api/releases.api");
const { typeDefs } = require("../schema/release.schema");
const { attachGraphQLRoute } = require("../routes/graphql.route");

test("GraphQL route starts and mounts at /graphql", async () => {
    const mountedRoutes = [];
    const app = {
        use(path, middleware) {
            mountedRoutes.push({ path, middleware });
        }
    };
    const apollo = await attachGraphQLRoute(app, { query: async () => ({ rows: [] }) });

    assert.equal(mountedRoutes.length, 1);
    assert.equal(mountedRoutes[0].path, "/graphql");
    assert.equal(typeof mountedRoutes[0].middleware, "function");
    await apollo.stop();
});

test("GraphQL schema defines the release queries and mutations", () => {
    const schema = buildASTSchema(parse(typeDefs));
    assert.deepEqual(Object.keys(schema.getQueryType().getFields()), ["releases", "release"]);
    assert.deepEqual(Object.keys(schema.getMutationType().getFields()), [
        "createRelease",
        "updateRelease",
        "setReleaseStep",
        "deleteRelease"
    ]);
});

test("release status is derived from the completed steps", () => {
    assert.equal(statusFromMask(0), "planned");
    assert.equal(statusFromMask(1), "ongoing");
    assert.equal(statusFromMask(allStepsMask), "done");
});

test("step completion updates the bitmask and returns the derived release state", async () => {
    let savedMask = 0;
    const pool = {
        async query(_sql, [releaseId, completed, mask]) {
            savedMask = completed ? savedMask | mask : savedMask & ~mask;
            return {
                rows: [{
                    id: releaseId,
                    name: "June release",
                    date: new Date("2026-06-01T12:00:00.000Z"),
                    additional_info: null,
                    completed_steps: savedMask
                }]
            };
        }
    };
    const resolvers = createResolvers(pool);

    const release = await resolvers.Mutation.setReleaseStep(null, {
        releaseId: "1",
        stepId: steps[0].id,
        completed: true
    });
    assert.equal(release.status, "ongoing");
    assert.equal(release.steps[0].completed, true);

    const uncheckedRelease = await resolvers.Mutation.setReleaseStep(null, {
        releaseId: "1",
        stepId: steps[0].id,
        completed: false
    });
    assert.equal(uncheckedRelease.status, "planned");
    assert.equal(uncheckedRelease.steps[0].completed, false);
});

test("all fixed steps produce a done release", () => {
    const completed = stepsFromMask(allStepsMask);
    assert.equal(completed.length, 8);
    assert.ok(completed.every((step) => step.completed));
    assert.equal(statusFromMask(allStepsMask), "done");
});
