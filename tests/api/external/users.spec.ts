import { expect, test } from "../../../src/fixtures/api.fixture.js";
import type { UserPayload } from "../../../src/api/models/user.model.js";

const testUser: UserPayload = {
  name: "John Doe",
  username: "johndoe",
  email: "john.doe@example.com",
};

test.describe("Users API", () => {
  test("@smoke should retrieve all users", async ({ usersApi }) => {
    const response = await usersApi.getUsers();

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const users = await response.json();

    expect(Array.isArray(users)).toBeTruthy();
    expect(users).toHaveLength(10);
    expect(users[0]).toMatchObject({
      id: 1,
      name: "Leanne Graham",
      username: "Bret",
    });
  });

  test("should retrieve a user by ID", async ({ usersApi }) => {
    const response = await usersApi.getUserById(1);

    expect(response.status()).toBe(200);

    const user = await response.json();

    expect(user).toMatchObject({
      id: 1,
      name: "Leanne Graham",
      username: "Bret",
      email: "Sincere@april.biz",
    });
  });

  test("should create a user", async ({ usersApi }) => {
    const response = await usersApi.createUser(testUser);

    expect(response.status()).toBe(201);

    const createdUser = await response.json();

    expect(createdUser).toMatchObject({
      id: 11,
      ...testUser,
    });
  });

  test("should update a user", async ({ usersApi }) => {
    const updatedUser: UserPayload = {
      name: "John Updated",
      username: "johnupdated",
      email: "john.updated@example.com",
    };

    const response = await usersApi.updateUser(1, updatedUser);

    expect(response.status()).toBe(200);

    const result = await response.json();

    expect(result).toMatchObject({
      id: 1,
      ...updatedUser,
    });
  });

  test("should partially update a user", async ({ usersApi }) => {
    const partialUpdate = {
      name: "John Partially Updated",
    };

    const response = await usersApi.patchUser(1, partialUpdate);

    expect(response.status()).toBe(200);

    const result = await response.json();

    expect(result).toMatchObject({
      id: 1,
      name: partialUpdate.name,
    });
  });

  test("should delete a user", async ({ usersApi }) => {
    const response = await usersApi.deleteUser(1);

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();
  });
});
