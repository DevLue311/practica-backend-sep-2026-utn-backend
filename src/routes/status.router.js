import express from "express"
import statusController from "../controllers/status.controller.js"

const statusRouter = express.Router()

statusRouter.get(
    "/ping", // en realidad esto es /api/status/ping, por lo del app.use en main.js
    statusController.ping
)

statusRouter.get(
    "/",
    statusController.index
)

export default statusRouter
