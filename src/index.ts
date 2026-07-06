import express, { Request, Response } from "express";
import cors from "cors";
import authController from "./controllers/auth.controller";
import memoController from "./controllers/memo.controller";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authController);
app.use("/api/users", authController);
app.use("/api/memos", memoController);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
