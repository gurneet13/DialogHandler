require("dotenv").config(); // load .env file
const MongoConnector = require("./mongo");

const Mongo = new MongoConnector(process.env.MONGOURI, process.env.MONGO_DATABASE);

module.exports = { Mongo };