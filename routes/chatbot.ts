import { Router, Request, Response } from "express";
import { openai, CHAT_MODEL } from "../connections/OpenAI";
import Product from "../models/Product";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    // Safe destructure — handles undefined req.body
    const body = req.body || {};
    const message = body.message;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Message is required",
        receivedBody: req.body,
        contentType: req.headers["content-type"] || "not set",
        hint: "Send JSON body like: { \"message\": \"your question\" }",
      });
    }

    const products = await Product.findAll({
      attributes: ["id", "title", "price", "description"],
      limit: 50,
    });

    const productContext = products
      .map(
        (p: any) =>
          `ID:${p.id} | ${p.title} | Price: ₹${p.price} | ${p.description?.slice(0, 100) || ""}`
      )
      .join("\n");

    const completion = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        {
          role: "system",
         content: `You are a helpful ecommerce assistant for "Furnew".

RULES:
- Keep responses short and clear (maximum 5 lines).
- When listing products, always include: product name + price.
- Use bullet points for lists.
- Give direct answers — do not ask too many questions back.
- Only recommend products from the list below.

Available products:
${productContext}

If the user asks for a product not in the list, politely say you don't have it.`,
        },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const reply =
      completion.choices[0]?.message?.content || "Sorry, I couldn't respond.";

    res.json({ success: true, reply });
  } catch (err: any) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: err.message || "Chatbot failed" });
  }
});

export default router;