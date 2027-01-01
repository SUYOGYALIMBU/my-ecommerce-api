import { Request, Response, NextFunction } from "express";

const checkAdmin = (req: Request, res: Response, next: NextFunction) => {
  console.log("🚨 checkAdmin called");
  console.log("🔍 req.user:", req.user);
  console.log("🔍 isAdmin value:", (req.user as any)?.isAdmin);

  if (!(req.user as any)?.isAdmin) {
    console.log("❌ Admin check failed — sending 403");
    res.status(403).send();
    return;
  }

  console.log("✅ Admin confirmed");
  next();
};

export default checkAdmin;