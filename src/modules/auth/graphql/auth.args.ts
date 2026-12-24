
import { GraphQLInt, GraphQLNonNull, GraphQLString } from "graphql";
import { GenderGqlEnum } from "./auth.type";

export const GetUserArgs = {
  id: { type: new GraphQLNonNull(GraphQLInt) },
};

export const CreateUserArgs = {
  id: { type: new GraphQLNonNull(GraphQLInt) },
  age: { type: new GraphQLNonNull(GraphQLInt) },
  name: { type: new GraphQLNonNull(GraphQLString) },
  gender: { type: new GraphQLNonNull(GenderGqlEnum) },
};