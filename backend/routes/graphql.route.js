const { createResolvers } = require("../api/releases.api");
const { typeDefs, DateTime } = require("../schema/release.schema");

async function attachGraphQLRoute(app, pool) {
    const [{ ApolloServer }, { expressMiddleware }] = await Promise.all([
        import("@apollo/server"),
        import("@as-integrations/express5")
    ]);

    const apollo = new ApolloServer({
        typeDefs,
        resolvers: {
            ...createResolvers(pool),
            DateTime
        }
    });
    await apollo.start();
    app.use("/graphql", expressMiddleware(apollo));

    return apollo;
}

module.exports = { attachGraphQLRoute };
