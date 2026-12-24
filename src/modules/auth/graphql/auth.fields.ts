
import { GraphQLList } from "graphql";
import authService from "./auth.graphql.service";
import { UserType } from "./auth.type";
import { CreateUserArgs, GetUserArgs } from "./auth.args";
import { createUserGqlSchema } from "./auth.gql.validation";
import { authentication_gql } from "../../../common/middleware/authentication";
import { validation_gql } from "../../../common/middleware/validation";
import type { GqlContext } from "../../graphql/graphql.context";

class AuthFields {
  query = () => ({
    getUser: {
      type: UserType,
      args: GetUserArgs,
      resolve: (_parent: unknown, args: any) => authService.getUser(args),
    },
    getUsers: {
      type: new GraphQLList(UserType),
      resolve: async (_parent: unknown, _args: unknown, context: GqlContext) => {
        await authentication_gql(context.authorization);
        return authService.getUsers();
      },
    },
  });

  mutation = () => ({
    createUser: {
      type: UserType,
      args: CreateUserArgs,
      resolve: async (_parent: unknown, args: any, context: GqlContext) => {
        await authentication_gql(context.authorization);
        await validation_gql(createUserGqlSchema, args);
        return authService.createUser(args);
      },
    },
  });
}

export default new AuthFields();