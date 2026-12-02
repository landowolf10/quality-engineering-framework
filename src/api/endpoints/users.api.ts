import type { APIResponse } from "@playwright/test";

import { BaseApiClient } from "../clients/base-api.client.js";
import type { UserPayload } from "../models/user.model.js";

export class UsersApi extends BaseApiClient {
  async getUsers(): Promise<APIResponse> {
    return this.get("/users");
  }

  async getUserById(id: number): Promise<APIResponse> {
    return this.get(`/users/${id}`);
  }

  async createUser(user: UserPayload): Promise<APIResponse> {
    return this.post("/users", {
      data: user,
    });
  }

  async updateUser(id: number, user: UserPayload): Promise<APIResponse> {
    return this.put(`/users/${id}`, {
      data: user,
    });
  }

  async patchUser(id: number, user: Partial<UserPayload>): Promise<APIResponse> {
    return this.patch(`/users/${id}`, {
      data: user,
    });
  }

  async deleteUser(id: number): Promise<APIResponse> {
    return this.delete(`/users/${id}`);
  }
}
