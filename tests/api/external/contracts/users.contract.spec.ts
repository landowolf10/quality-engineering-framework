import { Ajv } from "ajv";
import { expect, test } from "../../../../src/fixtures/api.fixture.js";
import { userSchema, usersSchema } from "../../contracts/schemas/user.schema.js";

const ajv = new Ajv({ allErrors: true });

const validateUser = ajv.compile(userSchema);
const validateUsers = ajv.compile(usersSchema);

test.describe("Users API Contracts", () => {
  test("GET /users should return a valid users collection", async ({ usersApi }) => {
    const response = await usersApi.getUsers();

    expect(response.status()).toBe(200);

    const users: unknown = await response.json();

    expect(validateUsers(users), JSON.stringify(validateUsers.errors, null, 2)).toBeTruthy();
  });

  test("GET /users/1 should return a valid user", async ({ usersApi }) => {
    const response = await usersApi.getUserById(1);

    expect(response.status()).toBe(200);

    const user: unknown = await response.json();

    expect(validateUser(user), JSON.stringify(validateUser.errors, null, 2)).toBeTruthy();
  });
});
