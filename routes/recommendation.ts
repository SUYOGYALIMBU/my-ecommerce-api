import { Router, Request, Response } from "express";
import { Op } from "sequelize";
import Product from "../models/Product";
import ProductImage from "../models/ProductImage";   

const router = Router();

router.get("/:productId", async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const limit = parseInt(req.query.limit as string) || 4;

    const product: any = await Product.findByPk(Number(productId));
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // 1. Same category first (WITH images)
    let recommendations: any[] = await Product.findAll({
      where: {
        categoryId: product.categoryId,
        id: { [Op.ne]: productId },
      },
      include: [{ model: ProductImage, as: "images" }],   
      limit,
    });

    // 2. Fill remaining with latest products
    if (recommendations.length < limit) {
      const needed = limit - recommendations.length;
      const excludeIds = [productId, ...recommendations.map((p) => p.id)];

      const latest = await Product.findAll({
        where: { id: { [Op.notIn]: excludeIds } },
        include: [{ model: ProductImage, as: "images" }],  
        order: [["createdAt", "DESC"]],
        limit: needed,
      });

      recommendations = [...recommendations, ...latest];
    }

    res.json({
      success: true,
      productId,
      count: recommendations.length,
      recommendations,
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    res.status(500).json({ error: "Failed to get recommendations" });
  }
});

export default router;