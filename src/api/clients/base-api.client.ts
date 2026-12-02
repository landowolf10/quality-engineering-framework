import type { APIRequestContext, APIResponse } from "@playwright/test";

type GetOptions = NonNullable<Parameters<APIRequestContext["get"]>[1]>;

type PostOptions = NonNullable<Parameters<APIRequestContext["post"]>[1]>;

type PutOptions = NonNullable<Parameters<APIRequestContext["put"]>[1]>;

type PatchOptions = NonNullable<Parameters<APIRequestContext["patch"]>[1]>;

type DeleteOptions = NonNullable<Parameters<APIRequestContext["delete"]>[1]>;

export class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  async get(endpoint: string, options?: GetOptions): Promise<APIResponse> {
    return this.request.get(endpoint, options);
  }

  async post(endpoint: string, options?: PostOptions): Promise<APIResponse> {
    return this.request.post(endpoint, options);
  }

  async put(endpoint: string, options?: PutOptions): Promise<APIResponse> {
    return this.request.put(endpoint, options);
  }

  async patch(endpoint: string, options?: PatchOptions): Promise<APIResponse> {
    return this.request.patch(endpoint, options);
  }

  async delete(endpoint: string, options?: DeleteOptions): Promise<APIResponse> {
    return this.request.delete(endpoint, options);
  }
}
