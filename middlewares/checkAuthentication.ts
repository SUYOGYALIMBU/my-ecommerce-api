import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const checkAuthentication = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.log("🚨 checkAuthentication called");

  let token = req.headers.authorization?.replace("Bearer ", "") || "";
  console.log("🔑 token length:", token.length);

  try {
    var user = jwt.verify(token, process.env.JWT_SECRET || "");
    console.log("✅ Decoded user:", user);

    req.user = user;
    next();
  } catch (err) {
    console.log("❌ Auth failed:", err);

    let message = "";
    let stack = "";
    if (err instanceof Error) {
      message = err.message;
      stack = err.stack || "";
    }

    res.status(401).send({
      msg: "invalid credentails | intercepted by middleware",
      error: process.env.APP_ENV == "local" ? message : null,
      stack: process.env.APP_ENV == "local" ? stack : null,
    });
  }
};

export default checkAuthentication;