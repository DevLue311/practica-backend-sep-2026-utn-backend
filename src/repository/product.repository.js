import Producto from "../models/product.model.js";


export async function crearProducto(title, price){
    return await Producto.create({
        title: title,
        price: price
    })
}

export async function buscarProductoPorId(product_id){
    return await Producto.findById(product_id)
}

export async function eliminarProductoPorId (product_id){
    return await Producto.findByIdAndDelete(product_id)
}


export async function actualizarProductoPorId(product_id, nuevos_datos){
    return await Producto.findByIdAndUpdate(
        product_id,
        nuevos_datos,
        {new: true }
    )
}