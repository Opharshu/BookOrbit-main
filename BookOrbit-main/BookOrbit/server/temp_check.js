const mongoose = require('mongoose');

mongoose.connect('mongodb://harsh:harsh123@ac-pagwfwp-shard-00-00.mnkwz4h.mongodb.net:27017,ac-pagwfwp-shard-00-01.mnkwz4h.mongodb.net:27017,ac-pagwfwp-shard-00-02.mnkwz4h.mongodb.net:27017/book-orbit?ssl=true&replicaSet=atlas-eemy5b-shard-0&authSource=admin&retryWrites=true&w=majority').then(async () => {
  const db = mongoose.connection;
  const book = await db.collection('books').findOne({fileUrl: {$exists: true}});
  console.log('fileUrl:', book?.fileUrl);
  process.exit(0);
}).catch(console.error);
