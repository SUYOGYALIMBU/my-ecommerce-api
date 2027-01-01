import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import z from "zod"
import User from "../models/User";

export const signup = async (req: Request, res: Response) => {
  if (!req.body.password) {
    res.status(400).send({
      msg: "Validation Error",
      errors: [
        {
          field: "password",
          msg: "required",
        },
      ],
    });
  }

  if (req.body.password && req.body.password.length < 8) {
    res.status(400).send({
      msg: "Validation Error",
      errors: [
        {
          field: "password",
          msg: "min 8 charcs reuired ",
        },
      ],
    });
  }

  let hash = await bcrypt.hash(req.body.password, 10);

   let user = await User.create({
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    email: req.body.email,
    password: hash,
    isSeller: req.body.isSeller || false,
  });

  res.send({ msg: "user created successfully" });
};

export const login = async (req: Request, res: Response) => {
  try {
    const UserValidationSchema = z.object({
      email: z.email(),
      password: z.string().min(8, { error: "min 8 chars required" }),
    });

    const result = UserValidationSchema.safeParse(req.body);
    console.log(result);

    if (!result.success) {
      const errors = z.flattenError(result.error);
      console.log(errors);

      let validationErrors = {
        errors: errors.fieldErrors
      }

      let err: Record<string, string> = {};
      let arr = Object.entries(validationErrors.errors);

      arr.forEach((el) => {
        err[el[0]] = el[1].join(", ");
      });

      validationErrors.errors = err;
      res.status(400).send(validationErrors);
      return;
    }

    let user = await User.findOne({
      where: {
        email: req.body.email,
      },
    });

    if (user) {
      let matched = await bcrypt.compare(req.body.password, user.getDataValue("password"));
      if (matched) {
        const token = jwt.sign(
          {
            id: user.getDataValue("id"),
            firstName: user.getDataValue("firstName"),
            isSeller: user.getDataValue("isSeller"),
            isAdmin: user.getDataValue("isAdmin"),
            email: user.getDataValue("email"),
          },
          process.env.JWT_SECRET || "",
        );

        res.status(200).send({
          msg: "login success",
          token,
        });
        return;
      }
    }

    res.status(401).json({
      msg: "invalid credentials",
    });
  } catch (err) {

    let stack = ""
    if (err instanceof Error) {
      stack = err.stack || ""
    }

    res.status(500).send({
      msg: "SERVER error",
      stack: stack,
    });
  }
};