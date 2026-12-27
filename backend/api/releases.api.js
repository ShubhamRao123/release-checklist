const { GraphQLError } = require("graphql");

const steps = Object.freeze([
    { id: "prepare", name: "Prepare the release" },
    { id: "review", name: "Review changes and approvals" },
    { id: "tests", name: "Run automated tests" },
    { id: "build", name: "Build and verify artifacts" },
    { id: "staging", name: "Deploy to staging" },
    { id: "smoke-test", name: "Run smoke tests" },
    { id: "production", name: "Deploy to production" },
    { id: "monitor", name: "Monitor the release" }
]);

const allStepsMask = (1 << steps.length) - 1;

function statusFromMask(mask) {
    if (mask === 0) {
        return "planned";
    }
    return mask === allStepsMask ? "done" : "ongoing";
}

function stepsFromMask(mask) {
    return steps.map((step, index) => ({
        ...step,
        completed: (mask & (1 << index)) !== 0
    }));
}

function toRelease(row) {
    const completedSteps = Number(row.completed_steps);
    return {
        id: String(row.id),
        name: row.name,
        date: row.date,
        status: statusFromMask(completedSteps),
        additionalInfo: row.additional_info,
        steps: stepsFromMask(completedSteps)
    };
}

function parseReleaseId(id) {
    const value = String(id);
    if (!/^[1-9]\d*$/.test(value)) {
        throw new GraphQLError("Release id must be a positive integer.");
    }
    return value;
}

function createResolvers(pool) {
    return {
        Query: {
            async releases() {
                const { rows } = await pool.query(
                    `SELECT id, name, date, additional_info, completed_steps
                     FROM releases
                     ORDER BY date ASC, id ASC`
                );
                return rows.map(toRelease);
            },
            async release(_parent, { id }) {
                const { rows } = await pool.query(
                    `SELECT id, name, date, additional_info, completed_steps
                     FROM releases
                     WHERE id = $1`,
                    [parseReleaseId(id)]
                );
                return rows[0] ? toRelease(rows[0]) : null;
            }
        },
        Mutation: {
            async createRelease(_parent, { input }) {
                const name = input.name.trim();
                if (!name) {
                    throw new GraphQLError("Release name is required.");
                }

                const { rows } = await pool.query(
                    `INSERT INTO releases (name, date, additional_info)
                     VALUES ($1, $2, $3)
                     RETURNING id, name, date, additional_info, completed_steps`,
                    [name, input.date, input.additionalInfo ?? null]
                );
                return toRelease(rows[0]);
            },
            async updateRelease(_parent, { id, input }) {
                if (!Object.prototype.hasOwnProperty.call(input, "additionalInfo")) {
                    throw new GraphQLError("Provide additionalInfo to update the release.");
                }

                const { rows } = await pool.query(
                    `UPDATE releases
                     SET additional_info = $2
                     WHERE id = $1
                     RETURNING id, name, date, additional_info, completed_steps`,
                    [parseReleaseId(id), input.additionalInfo]
                );
                if (!rows[0]) {
                    throw new GraphQLError("Release not found.");
                }
                return toRelease(rows[0]);
            },
            async setReleaseStep(_parent, { releaseId, stepId, completed }) {
                const stepIndex = steps.findIndex((step) => step.id === stepId);
                if (stepIndex === -1) {
                    throw new GraphQLError(`Unknown release step: ${stepId}`);
                }

                const mask = 1 << stepIndex;
                const { rows } = await pool.query(
                    `UPDATE releases
                     SET completed_steps = CASE
                         WHEN $2 THEN completed_steps | $3
                         ELSE completed_steps & (~$3)
                     END
                     WHERE id = $1
                     RETURNING id, name, date, additional_info, completed_steps`,
                    [parseReleaseId(releaseId), completed, mask]
                );
                if (!rows[0]) {
                    throw new GraphQLError("Release not found.");
                }
                return toRelease(rows[0]);
            },
            async deleteRelease(_parent, { id }) {
                const result = await pool.query(
                    "DELETE FROM releases WHERE id = $1",
                    [parseReleaseId(id)]
                );
                return result.rowCount > 0;
            }
        }
    };
}

module.exports = {
    allStepsMask,
    createResolvers,
    statusFromMask,
    steps,
    stepsFromMask
};
