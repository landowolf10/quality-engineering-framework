
import { createServer, type Server } from "node:http";

const MAX_REQUEST_BODY_SIZE = 1_048_576; // 1 MiB

export interface MockApiServer {
  url: string;
  close: () => Promise<void>;
}

interface ErrorResponse {
  status: number;
  error: string;
  message: string;
}

interface UserPayload {
  name: string;
  username: string;
  email: string;
}

const errorResponses: Record<string, ErrorResponse> = {
  "/users/invalid": {
    status: 400,
    error: "Bad Request",
    message: "Invalid user identifier.",
  },
  "/protected": {
    status: 401,
    error: "Unauthorized",
    message: "Authentication is required.",
  },
  "/users/999": {
    status: 404,
    error: "Not Found",
    message: "User not found.",
  },
  "/internal-error": {
    status: 500,
    error: "Internal Server Error",
    message: "An unexpected error occurred.",
  },
};

function isValidUserPayload(payload: unknown): payload is UserPayload {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  const user = payload as Record<string, unknown>;

  return (
    typeof user.name === "string" &&
    user.name.trim().length > 0 &&
    typeof user.username === "string" &&
    user.username.trim().length > 0 &&
    typeof user.email === "string" &&
    user.email.trim().length > 0
  );
}

export async function startMockApiServer(): Promise<MockApiServer> {
  const server: Server = createServer(async (request, response) => {
    const pathname = new URL(
      request.url ?? "/",
      "http://127.0.0.1",
    ).pathname;

    const allowedMethods =
      pathname === "/users"
        ? ["POST"]
        : pathname === "/health" || Object.hasOwn(errorResponses, pathname)
          ? ["GET"]
          : undefined;

    if (allowedMethods && !allowedMethods.includes(request.method ?? "")) {
      response.writeHead(405, {
        "Content-Type": "application/json",
        Allow: allowedMethods.join(", "),
      });

      response.end(
        JSON.stringify({
          error: "Method Not Allowed",
          message: "The HTTP method is not allowed for this endpoint.",
        }),
      );
      return;
    }

    if (request.method === "GET" && pathname === "/health") {
      response.writeHead(200, {
        "Content-Type": "application/json",
      });

      response.end(JSON.stringify({ status: "ok" }));
      return;
    }

    const errorResponse = errorResponses[pathname];

    if (request.method === "GET" && errorResponse) {
      response.writeHead(errorResponse.status, {
        "Content-Type": "application/json",
      });

      response.end(
        JSON.stringify({
          error: errorResponse.error,
          message: errorResponse.message,
        }),
      );
      return;
    }

    if (request.method === "POST" && pathname === "/users") {
      const contentType = request.headers["content-type"];

      if (!contentType?.includes("application/json")) {
        response.writeHead(415, {
          "Content-Type": "application/json",
        });

        response.end(
          JSON.stringify({
            error: "Unsupported Media Type",
            message: "Content-Type must be application/json.",
          }),
        );
        return;
      }

      const chunks: Buffer[] = [];
      let requestBodySize = 0;

      try {
        for await (const chunk of request) {
          const buffer = Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk);

          requestBodySize += buffer.length;

          if (requestBodySize > MAX_REQUEST_BODY_SIZE) {
            response.writeHead(413, {
              "Content-Type": "application/json",
            });

            response.end(
              JSON.stringify({
                error: "Payload Too Large",
                message: "The request body exceeds the 1 MiB limit.",
              }),
            );
            return;
          }

          chunks.push(buffer);
        }

        const rawBody = Buffer.concat(chunks).toString("utf8");
        const payload: unknown = JSON.parse(rawBody);

        if (!isValidUserPayload(payload)) {
          response.writeHead(422, {
            "Content-Type": "application/json",
          });

          response.end(
            JSON.stringify({
              error: "Unprocessable Entity",
              message: "The user payload is invalid.",
            }),
          );
          return;
        }

        response.writeHead(201, {
          "Content-Type": "application/json",
        });

        response.end(
          JSON.stringify({
            id: 1,
            ...payload,
          }),
        );
        return;
      } catch {
        response.writeHead(400, {
          "Content-Type": "application/json",
        });

        response.end(
          JSON.stringify({
            error: "Bad Request",
            message: "The request body contains invalid JSON.",
          }),
        );
        return;
      }
    }

    response.writeHead(404, {
      "Content-Type": "application/json",
    });

    response.end(
      JSON.stringify({
        error: "Not Found",
        message: "Endpoint not found.",
      }),
    );
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);

    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    throw new Error("Unable to determine the mock API server address.");
  }

  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      }),
  };
}
