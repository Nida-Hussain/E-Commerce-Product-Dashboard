import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkDeleteProducts,
  getProductStats,
  getCategories,
} from "../controllers/productController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.use(protect);

router.get("/stats", getProductStats);
router.get("/categories", getCategories);
router.delete("/bulk", bulkDeleteProducts);

router.route("/").get(getProducts).post(upload.array("images", 8), createProduct);
router.route("/:id").get(getProduct).put(upload.array("images", 8), updateProduct).delete(deleteProduct);

export default router;
