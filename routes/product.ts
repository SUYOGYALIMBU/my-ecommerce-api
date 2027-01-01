import { Request } from "express";
import express from "express";
import multer from "multer";
import path from "path";

import {
  getProducts,
  getMyProducts,
  getProduct,
  storeProduct,
  deleteProduct,
  updateProduct,
} from "../controllers/product.js";

import checkAuthentication from "../middlewares/checkAuthentication";

import checkAdmin from "../middlewares/checkAdmin";

import Product from "../models/Product";

const router = express.Router();

const storage = multer.memoryStorage();

const upload = multer({ storage: storage });

router.get(
  "/api/products/mine",
  checkAuthentication,
  getMyProducts,
);

router.get("/api/products/:id", getProduct);

router.get("/api/products", getProducts);

router.post(
  "/api/products",
  checkAuthentication,
  upload.array("photos", 12),
  storeProduct,
);

router.put(
  "/api/products/:id",
  checkAuthentication,
  updateProduct,
);

router.delete(
  "/api/products/:id",
  checkAuthentication,
  deleteProduct,
);

router.patch(
  "/api/products/verify/:id",
  checkAuthentication,
  checkAdmin,
  (req: Request) => {
    Product.update(
      {
        isVerified: true,
      },
      {
        where: {
          id: req.params.id,
        },
      },
    );
  },
);

export default router;