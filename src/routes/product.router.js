import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import productController from "../controllers/product.controller.js"

const productsRouter = express.Router()

productsRouter.post(//crear producto
    "/",
    authMiddleware,
    productController.create
)

productsRouter.get(//Filtros: max_price, min_price, search_term
    "/",
    productController.getAll
)

productsRouter.get(//buscar producto por ID
    "/:product_id",
    productController.getById
)

productsRouter.delete(//eliminar por ID
    "/:product_id",
    productController.remove
)

productsRouter.put(//actualizar title o price por ID
    "/:product_id",
    productController.update
)

export default productsRouter
