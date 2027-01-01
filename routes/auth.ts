import { Request, Response } from "express";
import express from "express"

import { signup, login } from "../controllers/auth";
const router = express.Router();

router.post("/api/signup-1", (req: Request, res: Response) => {

});

router.post("/api/signup", signup);
router.post("/api/login", login);


export default router;
