const { GraphQLError, GraphQLScalarType, Kind } = require("graphql");

function parseDateTime(value) {
    if (typeof value !== "string" || value.trim() === "") {
        throw new GraphQLError("DateTime must be a valid ISO 8601 string.");
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw new GraphQLError("DateTime must be a valid ISO 8601 string.");
    }
    return date;
}

const DateTime = new GraphQLScalarType({
    name: "DateTime",
    description: "An ISO 8601 date-time value.",
    serialize(value) {
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new GraphQLError("Cannot serialize an invalid DateTime.");
        }
        return date.toISOString();
    },
    parseValue: parseDateTime,
    parseLiteral(ast) {
        if (ast.kind !== Kind.STRING) {
            throw new GraphQLError("DateTime must be an ISO 8601 string.");
        }
        return parseDateTime(ast.value);
    }
});

const typeDefs = `#graphql
    scalar DateTime

    enum ReleaseStatus {
        planned
        ongoing
        done
    }

    type Step {
        id: ID!
        name: String!
        completed: Boolean!
    }

    type Release {
        id: ID!
        name: String!
        date: DateTime!
        status: ReleaseStatus!
        additionalInfo: String
        steps: [Step!]!
    }

    input CreateReleaseInput {
        name: String!
        date: DateTime!
        additionalInfo: String
    }

    input UpdateReleaseInput {
        additionalInfo: String
    }

    type Query {
        releases: [Release!]!
        release(id: ID!): Release
    }

    type Mutation {
        createRelease(input: CreateReleaseInput!): Release!
        updateRelease(id: ID!, input: UpdateReleaseInput!): Release!
        setReleaseStep(releaseId: ID!, stepId: ID!, completed: Boolean!): Release!
        deleteRelease(id: ID!): Boolean!
    }
`;

module.exports = { DateTime, typeDefs };
