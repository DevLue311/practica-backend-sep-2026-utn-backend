import mongoose, { mongo } from "mongoose"


const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
})


export const PRODUCTOS_COLLECTION_NAME = "productos"

const Producto = mongoose.model(PRODUCTOS_COLLECTION_NAME, productSchema)

export default Producto