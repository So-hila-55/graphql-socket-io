

import { GraphQLObjectType, GraphQLSchema } from "graphql";
import authFields from "../auth/graphql/auth.fields";

export const schema_gql = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "Query",
    fields: {
      ...authFields.query(),
    },
  }),

  mutation: new GraphQLObjectType({
    name: "Mutation",
    fields: {
      ...authFields.mutation(),
    },
  }),
});