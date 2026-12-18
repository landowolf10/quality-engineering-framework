
import { test as base } from "@playwright/test";

import { startMockApiServer } from "../server/mock-api.server.js";

interface LocalApiFixtures {
  localApiUrl: string;
}


export const test = base.extend<LocalApiFixtures>({
  localApiUrl: async ({ request }, use) => {
    void request; // Ensure the request fixture is used to avoid unused variable warning
    const server = await startMockApiServer();

    try {
      await use(server.url);
    } finally {
      await server.close();
    }
  },
});


export { expect } from "@playwright/test";
