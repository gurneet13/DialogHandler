const { Mongo } = require("../config/db");
const config = require("../config/index");
const momenttz = require("moment-timezone");
const { ObjectId: ObjectID } = require("mongodb");
const { v4: uuidv4 } = require("uuid");

const mongo = {
    get() {
      return Mongo.db;
    },
    getObjectId(id) {
      return ObjectID(id);
    },
    async findOne(collection, filter, projection = {}) {
      const result = await Mongo.db
        .collection(collection)
        .findOne(filter, projection);
      return result;
    },
    async count(collection, filter, options = {}) {
      const result = await Mongo.db.collection(collection).count(filter, options);
      return result;
    },
    async find(
      collection,
      filter = {},
      projection = {},
      skip = 0,
      limit = 200000
    ) {
        console.log(collection,filter)
      const result = await Mongo.db
        .collection(collection)
        .find(filter, projection)
        .skip(skip)
        .limit(limit)
        // .aggregate()
        .toArray();
      return result;
    },
    async findAndPaginate(
      collection,
      filter = {},
      projection = {},
      skip = 0,
      limit = 200000
    ) {
      const dataParams = [{ $match: filter }, { $skip: skip }, { $limit: limit }];
      if (Object.keys(projection).length > 0) {
        dataParams.push({ $project: projection });
      }
  
      console.log("projection got in mongo func", projection);
  
      let result = [];
      result = await Mongo.db
        .collection(collection)
        .aggregate([
          {
            $facet: {
              totalData: dataParams,
              totalCount: [
                {
                  $match: filter,
                },
                {
                  $group: { _id: null, count: { $sum: 1 } },
                },
              ],
            },
          },
        ])
        .toArray();
  
      return result;
    },
    async findAll(collection, filter, projection = {}) {
      console.log("(util.js):projection findAll, ", projection);
      const result = await Mongo.db
        .collection(collection)
        .find(filter, projection)
        .toArray();
      return result;
    },
    async findAllSkipLimit(
      collection,
      filter,
      projection = {},
      skip = 0,
      limit = 0
    ) {
      console.log("(util.js):projection findAll, ", projection);
      const result = await Mongo.db
        .collection(collection)
        .find(filter, projection)
        .skip(skip)
        .limit(limit)
        .toArray();
      return result;
    },
    async insertOne(collection, insertData) {
      const result = await Mongo.db.collection(collection).insertOne(insertData);
      return result;
    },
    async insertMany(collection, insertData) {
      const result = await Mongo.db.collection(collection).insertMany(insertData);
      return result;
    },
    async updateOne(collection, filter, upsetData) {
      const result = await Mongo.db
        .collection(collection)
        .updateOne(filter, upsetData, { upsert: true });
      return result;
    },
    async updateMany(collection, filter, upsetData) {
      const result = await Mongo.db
        .collection(collection)
        .updateMany(filter, upsetData, { upsert: true });
      return result;
    },
    async aggregateData(collection, query) {
      return await Mongo.db
        .collection(collection)
        .aggregate(query, { allowDiskUse: true })
        .toArray();
    },
    async remove(collection, filter) {
      const result = await Mongo.db.collection(collection).deleteOne(filter);
      return result;
    },
    async removeAll(collection, filter) {
      const result = await Mongo.db.collection(collection).remove(filter);
      return result;
    },
    async findAndPaginateSkillMappings(
      collection,
      filter = {},
      sortOn = "importTime",
      projection = {},
      skip = 0,
      limit = 2000000
    ) {
      let tmpData = {};
      tmpData[sortOn] = 1;
      const dataParams = [
        { $match: filter },
        { $skip: skip },
        { $limit: limit },
        { $sort: tmpData },
      ];
      if (Object.keys(projection).length > 0) {
        dataParams.push({ $project: projection });
      }
  
      console.log("projection got in mongo func", projection);
  
      let result = [];
      result = await Mongo.db
        .collection(collection)
        .aggregate([
          {
            $facet: {
              totalData: dataParams,
              totalCount: [
                {
                  $group: { _id: null, count: { $sum: 1 } },
                },
              ],
            },
          },
        ])
        .toArray();
  
      return result;
    },
    async insertBulk(
      collection,
      arrayOfObject,
      filter,
      createByObjTemp,
      uniqueKeyName
    ) {
      var bulk = Mongo.db.collection(collection).initializeUnorderedBulkOp();
      arrayOfObject.forEach((item) => {
        let filterTemp = {};
  
        const id = uuidv4();
  
        const uniqueKey = uniqueKeyName
          ? item[uniqueKeyName].toLowerCase().trim().replace(/ +/g, "")
          : "";
  
        item.uniqueKey = uniqueKey;
  
        if (filter && Array.isArray(filter) && filter.length) {
          filter.forEach((key) => {
            if (item[key]) {
              filterTemp[key] = item[key];
            }
          });
  
          const storeObj = {
            ...item,
            ...(createByObjTemp || {}),
            _id: id,
          };
  
          console.log("filterTemp insertBulk", filterTemp);
  
          bulk
            .find({ ...filterTemp })
            .upsert()
            .updateOne({
              $set: storeObj,
            });
        } else {
          bulk.insert({
            ...item,
            uniqueKey: uniqueKey,
            ...(createByObjTemp || {}),
            _id: id,
          });
        }
  
        // bulk.insert({
        // _id: uuidv4(),
        // ...item,
        // });
      });
      bulk.execute();
      return true;
    },
};

const findVal = (object, key) => {
  var value;
  Object.keys(object).some(function (k) {
    if (k === key) {
      value = object[k];
      return true;
    }
    if (object[k] && typeof object[k] === "object") {
      value = findVal(object[k], key);
      return value !== undefined;
    }
  });
  return value;
};

module.exports = {
    mongo,
    config,
    momenttz,
    findVal
};