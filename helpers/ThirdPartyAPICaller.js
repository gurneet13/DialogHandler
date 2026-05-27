/* eslint-disable no-console */
const axios = require('axios');
const https = require('https');
const request = require('request');

class ThirdPartyAPICaller {
  constructor() { }

  async thirdPartyAPI_Call(type, url, body, actucalResponse = false, headers = {}) {
    if (type === "GET") {
      try {
        return await axios.get(url, { headers });
      } catch (error) {
        return { statusCode: 404, success: false, msg: 'API_ISSUE', err: error };
      }
    }
    if (type === "POST") {
      try {
        let tData = await axios.post(url, body, {
          headers,
          // Only disable cert verification in development (e.g. self-signed certs).
          // Never set this to false in production.
          httpsAgent: new https.Agent({
            rejectUnauthorized: process.env.NODE_ENV !== 'development'
          })
        });
        if (actucalResponse) {
          return tData;
        }
        if (tData && tData.statusCode && tData.OUTPUT) {
          return { statusCode: tData.STATUS_CODE, success: tData.OUTPUT, msg: tData.LOG || "" };
        }
        return tData;
      } catch (error) {
        console.log(`thirdPartyAPI_Call`, error);
        return { statusCode: 404, success: false, msg: 'API_ISSUE', err: error };
      }
    }
  }

  async syncAPIRequest(clientServerOptions, actucalResponse = false) {
    return new Promise(function (resolve, reject) {
      request(clientServerOptions, function (error, res, body) {
        if (!error && res && res.statusCode == 200) {
          console.log(res.statusCode);
          if (actucalResponse) {
            resolve(body);
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            console.log(e);
            resolve({ success: false, status: 'Invalid Data' });
          }
        } else {
          console.log('syncAPIRequest error:', error);
          if (error) {
            reject(error);
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            console.log(e);
            resolve(body);
          }
        }
      });
    });
  }
}

module.exports = ThirdPartyAPICaller;
