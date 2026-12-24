

import { AppError } from "../../../common/utils/globalErrorHandling";

interface IGqlUser {
  id: number;
  name: string;
  age: number;
  gender: "male" | "female";
}

class AuthGraphqlService {
  private users: IGqlUser[] = [];

  getUsers = () => this.users;

  getUser = ({ id }: { id: number }) => {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new AppError("User not found", 404);
    return user;
  };

  createUser = (args: IGqlUser) => {
    if (this.users.some((u) => u.id === args.id)) {
      throw new AppError("User already exists", 409);
    }
    this.users.push(args);
    return args;
  };
}

export default new AuthGraphqlService();