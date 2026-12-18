import { expect, test } from "./fixtures/local-api.fixture.js";

test.describe("Local API - Health Check", () => {
  test("GET /health should return HTTP 200", async ({ request, localApiUrl }) => {
    const response = await request.get(`${localApiUrl}/health`);

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const body: unknown = await response.json();

    expect(body).toEqual({
      status: "ok",
    });
  });
});

test.describe("Local API - Error Handling", () => {
  test("GET /users/invalid should return HTTP 400", async ({ request, localApiUrl }) => {
    const response = await request.get(`${localApiUrl}/users/invalid`);

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      error: "Bad Request",
      message: "Invalid user identifier.",
    });
  });

  test("GET /protected should return HTTP 401", async ({ request, localApiUrl }) => {
    const response = await request.get(`${localApiUrl}/protected`);

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({
      error: "Unauthorized",
      message: "Authentication is required.",
    });
  });

  test("GET /users/999 should return HTTP 404", async ({ request, localApiUrl }) => {
    const response = await request.get(`${localApiUrl}/users/999`);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({
      error: "Not Found",
      message: "User not found.",
    });
  });

  test("GET /internal-error should return HTTP 500", async ({ request, localApiUrl }) => {
    const response = await request.get(`${localApiUrl}/internal-error`);

    expect(response.status()).toBe(500);
    expect(await response.json()).toEqual({
      error: "Internal Server Error",
      message: "An unexpected error occurred.",
    });
  });
});


test.describe("Local API - POST /users", () => {
  test("should return HTTP 400 for malformed JSON", async ({
    request,
    localApiUrl,
  }) => {
    const response = await request.post(`${localApiUrl}/users`, {
        data: Buffer.from('{"name":'),
        headers: {
            "Content-Type": "application/json",
        },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      error: "Bad Request",
      message: "The request body contains invalid JSON.",
    });
  });

  test("should return HTTP 422 for an invalid user payload", async ({
    request,
    localApiUrl,
  }) => {
    const response = await request.post(`${localApiUrl}/users`, {
        data: {
            name: "John Doe",
        },
    });

    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({
      error: "Unprocessable Entity",
      message: "The user payload is invalid.",
    });
  });

  test("should return HTTP 201 for a valid user payload", async ({
    request,
    localApiUrl,
  }) => {
    const payload = {
      name: "John Doe",
      username: "johndoe",
      email: "john@example.com",
    };

    const response = await request.post(`${localApiUrl}/users`, {
      data: payload,
    });

    expect(response.status()).toBe(201);
    expect(await response.json()).toEqual({
      id: 1,
      ...payload,
    });
  });
});

test.describe("Local API - HTTP Protocol Validation", () => {
  test("POST /health should return HTTP 405", async ({
    request,
    localApiUrl,
  }) => {
    const response = await request.post(`${localApiUrl}/health`);

    expect(response.status()).toBe(405);

    expect(await response.json()).toEqual({
      error: "Method Not Allowed",
      message: "The HTTP method is not allowed for this endpoint.",
    });
  });

  test("POST /users should return HTTP 415 for unsupported Content-Type", async ({
    request,
    localApiUrl,
  }) => {
    const response = await request.post(`${localApiUrl}/users`, {
      data: "name=John Doe",
      headers: {
        "Content-Type": "text/plain",
      },
    });

    expect(response.status()).toBe(415);

    expect(await response.json()).toEqual({
      error: "Unsupported Media Type",
      message: "Content-Type must be application/json.",
    });
  });

  test("POST /users should return HTTP 413 for oversized payload", async ({
    request,
    localApiUrl,
  }) => {
    const oversizedPayload = Buffer.alloc(1_048_577, "a");

    const response = await request.post(`${localApiUrl}/users`, {
      data: oversizedPayload,
      headers: {
        "Content-Type": "application/json",
      },
    });

    expect(response.status()).toBe(413);

    expect(await response.json()).toEqual({
      error: "Payload Too Large",
      message: "The request body exceeds the 1 MiB limit.",
    });
  });
});
