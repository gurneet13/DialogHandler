const http = require('http');
const express = require('express');
const  DialogHandler  = require("./DialogHandler");
const { config, mongo, momenttz } = require("./helpers/util");

const app = express();
const server = http.createServer(app);

new DialogHandler(server);

server.listen(config.port || 3033, () => {
    console.log(`listening on *:${config.port}`);
});