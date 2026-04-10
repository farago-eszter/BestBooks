import express, { NextFunction, Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import * as OpenApiValidator from "express-openapi-validator";
import { initializeApp } from "firebase/app";
import { initializeApp as initializeAdminApp } from "firebase-admin/app";
import { getAuth } from "firebase/auth";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import cors from "cors";

const firebaseConfig = {};

const appFire = initializeApp(firebaseConfig);
export const appFireAdmin = initializeAdminApp(firebaseConfig);

export const auth = getAuth(appFire);

const app = express();
mongoose.connect("mongodb://localhost/bestbooks");

app.use(express.json());

app.use(cors());

app.use(
  OpenApiValidator.middleware({
    apiSpec: path.join(__dirname, "openapi.yaml"),
    operationHandlers: path.join(__dirname, "controllers"),
    validateRequests: true,
    validateResponses: true,
    validateSecurity: {
      handlers: {
        BearerAuth: async (req: Request) => {
          const token = req.headers.authorization?.split(" ")[1];
          try {
            await getAdminAuth(appFireAdmin).verifyIdToken(token!);
            return true;
          } catch (error) {
            return false;
          }
        },
      },
    },
  }),
);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  res.status(err.status || 500).json({
    message: err.message,
    errors: err.errors,
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
