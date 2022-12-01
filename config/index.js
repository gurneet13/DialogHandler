require("dotenv").config(); // load .env file

//const privateRoutes = require("../routes/private.routes");
//const publicRoutes = require("../routes/public.routes");

const config = {
  migrate: false,
  //privateRoutes,
  //publicRoutes,
  port: process.env.PORT || "3033",
};

module.exports = config;
