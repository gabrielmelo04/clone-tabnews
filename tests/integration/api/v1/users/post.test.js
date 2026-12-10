import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/users", () => {
  // Quem vai executar esse teste
  describe("Anonymous user", () => {
    test("With unique and valid data", async () => {
      const reponse = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "gabrielmelo",
          email: "gabrielmelo@email.com",
          password: "senha123",
        }),
      });

      expect(reponse.status).toBe(201);

      const responseBody = await reponse.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "gabrielmelo",
        email: "gabrielmelo@email.com",
        password: "senha123",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4); // Versão 4 do UUID
      expect(Date.parse(responseBody.created_at)).not.toBeNaN(); // Verifica se a data é válida
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN(); // Verifica se a data é válida
    });

    test("With duplicate 'email'", async () => {
      const reponse1 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "emailduplicado1",
          email: "emailduplicate@email.com",
          password: "senha123",
        }),
      });

      const reponse2 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "emailduplicado2",
          email: "emailduplicate@email.com",
          password: "senha123",
        }),
      });

      // expect(reponse2.status).toBe(400);

      const responseBody = await reponse2.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar o cadastro.",
        statusCode: 400,
      });
    });

    test("With duplicate 'username'", async () => {
      const reponse1 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "nomeduplicate",
          email: "novoemail@email.com",
          password: "senha123",
        }),
      });

      const reponse2 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "Nomeduplicate",
          email: "novoemail2@email.com",
          password: "senha123",
        }),
      });

      // expect(reponse2.status).toBe(400);

      const responseBody = await reponse2.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar o cadastro.",
        statusCode: 400,
      });
    });
  });
});
