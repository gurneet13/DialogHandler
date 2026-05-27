/* eslint-disable no-console */
const dotenv = require('dotenv');

dotenv.config({ path: process.env.ENV_PATH || '.env' });

const { MongoClient } = require('mongodb');

let instance = null;
const reconnectionTimeout = 2 * 1000;
class MongoConnector {
  constructor(url, database) {
    if (instance) {
      return instance;
    }
    instance = this;

    this.url = url;
    this.database = database;
    this.isConnected = false;
    this.db = null;
    this.startMongoDB();
  }

  startMongoDB() {
    // eslint-disable-next-line no-underscore-dangle
    const _this = this;
    MongoClient.connect(this.url, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }, (err, client) => {
      if (err) {
        console.log("Mongo Connected Error", err);
        _this.db = null;
        _this.isConnected = false;
        setTimeout(() => {
          _this.startMongoDB();
        }, reconnectionTimeout);
      } else {
        // Log host only — never log the full URI as it contains credentials
        try {
          const host = new URL(_this.url).host;
          console.log(`Mongo Connected To ${host}`);
        } catch (_) {
          console.log('Mongo Connected');
        }
        _this.isConnected = true;
        _this.db = client.db(_this.database);
      }
    });
  }

  onClose() {
    console.log(`MongoDB connection was closed`);
  }

  onReconnect() {
    console.log(`MongoDB reconnected`);
  }
}

module.exports = MongoConnector;
