export interface UserPayload {
  name: string;
  username: string;
  email: string;
}

export interface User extends UserPayload {
  id: number;
}
