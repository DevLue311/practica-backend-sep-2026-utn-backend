import { buscarProductoPorId, crearProducto, eliminarProductoPorId } from "../repository/product.repository.js"
import ServerError from "../utils/serverError.utils.js"

const products = []

class ProductController {

    async create(request, response) {
        const { title, price } = request.body || {}

        if (!title || price === undefined) {
            throw new ServerError("title y price son valores requeridos", 400)
        }

        if (typeof title !== "string" || title.length < 2) {
            throw new ServerError("title debe ser un string de mas de 2 caracteres", 400)
        }

        if (isNaN(Number(price)) || Number(price) <= 0) {
            throw new ServerError("price debe ser un numero, positivo", 400)
        }

        products.push({
            title: title,
            price: Number(price),
            id: products.length + 1
        })

        await crearProducto(title, Number(price))

        return response.send({
            ok: true,
            message: "producto creado exitosamente"
        })
    }

    //Filtros: max_price, min_price, search_term
    getAll(request, response) {
        const { search_term, min_price, max_price } = request.query

        if (min_price && (isNaN(min_price) || min_price < 0)) {
            throw new ServerError("min_price debe ser un número positivo", 400)
        }

        if (max_price && (isNaN(max_price) || max_price < 0)) {
            throw new ServerError("max_price debe ser un número positivo", 400)
        }

        if (min_price && Number(min_price) >= Number(max_price)) {
            throw new ServerError("max_price debe ser un número mayor que min_price", 400)
        }

        let filtered_products = [...products]

        //Si hay precio mínimo, aplico este filtro
        if (min_price) {
            filtered_products = filtered_products.filter(product => product.price >= min_price)
        }

        //Si hay precio máximo, aplico este filtro
        if (max_price) {
            filtered_products = filtered_products.filter(product => product.price <= max_price)
        }

        if (search_term) {
            filtered_products = filtered_products.filter(product =>
                product.title?.toLowerCase().includes(search_term.trim().toLowerCase())
            )
        }

        return response.send({
            ok: true,
            message: "Lista de productos obtenida",
            data: {
                products: filtered_products
            }
        })
    }

    //buscar producto por ID
    async getById(request, response) {
        const { product_id } = request.params
        const product_detail = await buscarProductoPorId(product_id)

        if (!product_detail) {
            throw new ServerError("producto por id no encontrado", 404)
        }

        return response.send({
            ok: true,
            message: "Producto por  id encontrado exitosamente",
            data: product_detail
        })
    }

    //eliminar por ID
    async remove(request, response) {
        const { product_id } = request.params

        const product_to_delete = await eliminarProductoPorId(product_id)

        if (!product_to_delete) {
            throw new ServerError("Producto no encontrado", 404)
        }

        return response.send({
            ok: true,
            message: "Producto eliminado existosamente"
        })
    }

    //actualizar title o price por ID
    update(request, response) {
        const { product_id } = request.params
        const { price, title } = request.body || {}

        if (price !== undefined && (isNaN(price) || price <= 0)) {
            throw new ServerError("El precio debe ser un número positivo", 400)
        }

        if (title && title.length < 2) {
            throw new ServerError("El titulo debe ser un texto de más de 2 caracteres", 400)
        }

        const product = products.find(product => Number(product.id) === Number(product_id))

        if (!product) {
            throw new ServerError("Producto no encontrado", 404)
        }

        if (price !== undefined) {
            product.price = price
        }

        if (title) {
            product.title = title
        }

        return response.send({
            ok: true,
            message: "Producto actualizado exitosamente"
        })
    }
}

const productController = new ProductController()
export default productController
