import express from "express";
import type { Request, Response } from "express";

const PORT = 3000;

const app = express();

app.get("/health", (req: Request, res: Response) => {
  res.send({ msg: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
