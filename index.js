const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const admin = require("firebase-admin");
require("dotenv").config()

const serviceAccount = require("./serviceKey.json");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const middleware = async (req, res, next) => {
  const tokenContainer = req.headers.authorization;
  console.log(tokenContainer);
  
  if(!tokenContainer){
    res.send("not found token container")
  }
  const token = tokenContainer.split(" ")[1];


  try {
    await admin.auth().verifyIdToken(token);

    next();
  } catch (error) {
    res.status(401).send("Token not found");
  }
};
console.log();

console.log(process.env.DB_PASSWORD);

const uri =
  `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.4xbagdk.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    await client.connect();
    const db = client.db("Model-db");
    const modelCollection = db.collection("models");
    const downloadCollection = db.collection("download");

    app.get("/model", async (req, res) => {
      const result = await modelCollection.find().toArray();
      res.send(result);
    });
// My MODEL

app.get('/myModel',middleware,async(req,res)=>{
  const email=req.query.email
  const filter=({created_by:email})
  const result=await modelCollection.find(filter).toArray()
  res.send(result)
})
// DOWNLOAD

app.post('/download',async(req,res)=>{
  const data=req.body
  console.log(data);
    const result=await downloadCollection.insertOne(data)
  const id=req.params.id
  const filter=({_id:id})

  const increment={
    $inc:{
      downloads:1
    }
  }
  const downloadCounted=await downloadCollection.updateOne(filter,increment)
  

  res.send({result,downloadCounted})
})
// GET DOWNLOAD LIST

app.get('/download',middleware,async(req,res)=>{
  const email=req.query.email
 
  
  const filter=({download_by: email})
  const result=await downloadCollection.find(filter).toArray()
  res.send(result)
})
// ADD MODEL
    app.post("/model", async (req, res) => {
      data = req.body;
       delete data._id;

       
      const result = await modelCollection.insertOne(data);
      res.send(result);
    });
    
    // get data for home

    app.get("/home", async (req, res) => {
      const data = await modelCollection
        .find()
        .limit(6)
        .sort({ created_at: -1 })
        .toArray();
      res.send(data);
    });
    // GET BY ID
    app.get("/details/:id", middleware, async (req, res) => {
      const id = req.params.id;
      const result = await modelCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });
// UPDATE
    app.put("/update/:id", async (req, res) => {
      const id = req.params.id;
      const data = req.body;

      const filter = modelCollection.findOne({ _id: new ObjectId(id) });
      const updateData = {
        $set: data,
      };
      const result = await modelCollection.updateOne(filter, updateData);
      res.send(result);
    });
// Delete
    app.delete("/delete/:id", async (req, res) => {
      const id = req.params.id;
      const targetedData = { _id: new ObjectId(id) };
      const result = await modelCollection.deleteOne(targetedData);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("the 3d us running");
});
app.listen(port, () => {
  console.log(`The server is running on ${port}`);
});

// db:Model-3d
// pass:TycLS3Fnk9JTvv7u
