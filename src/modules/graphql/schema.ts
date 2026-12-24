

import {
  GraphQLEnumType,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";

import { AppError } from "../../common/utils/globalErrorHandling";



interface IGqlUser {
  id: number;
  name: string;
  age: number;
  gender: "male" | "female";
}


const users: IGqlUser[] = [];

const GenderEnum = new GraphQLEnumType({
  name: "Gender",
  values: {
    MALE: { value: "male" },
    FEMALE: { value: "female" },
  },
});

const UserType = new GraphQLObjectType({
  name: "User",
  fields: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    age: { type: GraphQLInt },
    gender: { type: GraphQLString },
  },
});

const userArgs = {
  id: { type: new GraphQLNonNull(GraphQLInt) },
  age: { type: new GraphQLNonNull(GraphQLInt) },
  name: { type: new GraphQLNonNull(GraphQLString) },
  gender: { type: new GraphQLNonNull(GenderEnum) },
};

export const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "Query",
    fields: {
      getUsers: {
        type: new GraphQLList(UserType),
        resolve: () => users,
      },
    },
  }),

  mutation: new GraphQLObjectType({
    name: "Mutation",
    fields: {
     
      createUser: {
        type: GraphQLString,
        args: userArgs,
        resolve: (_parent, args: IGqlUser) => {
          if (users.some((user) => user.id === args.id)) {
            return "already exist";
          }
          users.push(args);
          return "User created successfully";
        },
      },

      addUser: {
        type: new GraphQLList(UserType),
        args: userArgs,
        resolve: (_parent, args: IGqlUser) => {
          if (users.some((user) => user.id === args.id)) {
            throw new AppError("user already exists", 409);
          }
          users.push(args);
          return users;
        },
      },
    },
  }),
});