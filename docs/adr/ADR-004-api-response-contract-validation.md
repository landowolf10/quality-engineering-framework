# ADR-004: API Response Contract Validation

- **Status:** Accepted
- **Date:** 2026-12-10

## Context

TypeScript interfaces provide compile-time type checking but do not validate the structure of HTTP responses at runtime.

The API testing framework requires a reusable mechanism to validate response payloads against explicit contracts, independently of functional CRUD assertions.

## Decision

Adopt **Ajv (JSON Schema)** as the runtime validation library for API response contracts.

Contract schemas will be maintained separately from API models and functional tests.

Initial implementation:

- `tests/api/contracts/schemas/user.schema.ts`
- `tests/api/contracts/users.contract.spec.ts`

The initial contracts validate:

- `GET /users`: response must be an array of valid users.
- `GET /users/1`: response must be a valid user object.

The user schema requires:

- `id`: integer.
- `name`: string.
- `username`: string.
- `email`: string.

Additional properties are allowed to support API evolution without unnecessarily breaking existing contracts.

Ajv uses `allErrors: true` to provide detailed validation feedback.

## Consequences

### Positive

- Runtime validation of API response structures.
- Reusable JSON schemas.
- Clear separation between functional tests and contract validation.
- More informative validation failures.
- Compatibility with strict TypeScript configuration.

### Trade-offs

- Schemas must be maintained as API contracts evolve.
- JSON Schema validation introduces an additional development dependency.
- Structural validation does not replace business-rule or functional assertions.

## Future considerations

- Extend contract coverage to additional API resources.
- Evaluate schema reuse and shared contract organization as the API grows.
- Consider response validation for error payloads and negative scenarios.
