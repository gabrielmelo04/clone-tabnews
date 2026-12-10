import retry from "async-retry";
import database from "infra/database.js";
import migrator from "models/migrator.js";

//Esperar todos os serviços estarem prontos para iniciar os testes
async function waitForAllServices() {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, { retries: 100, maxTimeout: 10000 }); // retries -> quantidade de tentativas, 100 -> 100 tentativas

    async function fetchStatusPage(bail, tryNumber) {
      // bail -> se o erro for diferente de 200, cancela a tentativa tryNumber -> número da tentativa
      console.log(`Trying to connect to web server... (${tryNumber})`);
      const response = await fetch("http://localhost:3000/api/v1/status");

      if (response.status !== 200) {
        throw Error();
      }
    }
  }
}

// Limpar o banco de dados antes de cada teste
async function clearDatabase() {
  await database.query("drop schema public cascade; create schema public;");
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

const orchestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
};

export default orchestrator;
