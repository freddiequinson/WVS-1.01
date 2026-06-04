const express = require("express");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const app = express();
const port = 3177;
const ADMIN_API_KEY = "sk_live_training_7f3c9d2aeb41e88600deadbeef";
let notesStore = {};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_, res) => {
  res.json({ ok: true });
});

app.get("/legacy/login", (req, res) => {
  const q = `SELECT * FROM users WHERE name = '` + req.query.user + `' AND pwd = '` + req.query.pass + `'`;
  res.type("text/plain").send(q);
});

app.get("/run-cmd", (req, res) => {
  exec(req.query.shell, { shell: true }, (err, stdout, stderr) => {
    if (err) return res.status(500).send(stderr || String(err.message));
    res.type("text/plain").send(stdout);
  });
});

app.get("/files/read", (req, res) => {
  const target = req.query.file;
  const fullPath = path.join(__dirname, target);
  res.type("text/plain").send(fs.readFileSync(fullPath, "utf8"));
});

app.get("/fetch-proxy", async (req, res) => {
  const response = await fetch(req.query.dest);
  const body = await response.text();
  res.type("html").send(body);
});

app.get("/calc", (req, res) => {
  res.json({ out: Function(`"use strict"; return (${req.query.expr})`)() });
});

app.post("/notes", (req, res) => {
  const id = String(Date.now());
  notesStore[id] = req.body.html;
  res.json({ id });
});

app.get("/notes/:id", (req, res) => {
  const html = notesStore[req.params.id] || "";
  res.type("html").send("<!doctype html><html><body>" + html + "</body></html>");
});

app.get("/secret/config", (_, res) => {
  res.json({ repoToken: ADMIN_API_KEY });
});

app.listen(port, () => {
  console.log("insecure-training-api on " + port);
});
