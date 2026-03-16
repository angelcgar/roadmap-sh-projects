#!/usr/bin/env node

const https = require("https");

// Obtener el nombre de usuario desde la línea de comandos
const username = process.argv[2];

if (!username) {
  console.error("⚠️  Por favor proporciona un nombre de usuario de GitHub.");
  console.error("Ejemplo: github-activity <username>");
  process.exit(1);
}

const options = {
  hostname: "api.github.com",
  path: `/users/${username}/events`,
  method: "GET",
  headers: {
    "User-Agent": "node.js"
  }
};

const req = https.request(options, res => {
  let data = "";

  if (res.statusCode !== 200) {
    console.error(`❌ Error: ${res.statusCode} - Usuario no encontrado o problema con la API`);
    process.exit(1);
  }

  res.on("data", chunk => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const events = JSON.parse(data);

      if (events.length === 0) {
        console.log("ℹ️  No se encontró actividad reciente.");
        return;
      }

      events.slice(0, 10).forEach(event => {
        const repo = event.repo.name;

        let message = "";

        switch (event.type) {
          case "PushEvent":
            const commits = event.payload.commits?.length || 0;
            message = `Pushed ${commits} commit(s) to ${repo}`;
            break;
          case "IssuesEvent":
            message = `${event.payload.action} an issue in ${repo}`;
            break;
          case "WatchEvent":
            message = `Starred ${repo}`;
            break;
          case "ForkEvent":
            message = `Forked ${repo}`;
            break;
          default:
            message = `${event.type} in ${repo}`;
        }

        console.log("- " + message);
      });

    } catch (err) {
      console.error("❌ Error al analizar la respuesta:", err.message);
    }
  });
});

req.on("error", error => {
  console.error("❌ Error de red:", error.message);
});

req.end();
