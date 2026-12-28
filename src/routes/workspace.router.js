import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import workspaceController from "../controllers/workspace.controller.js"

const workspaceRouter = express.Router()

workspaceRouter.get(
    "/",
    authMiddleware,
    workspaceController.list
)

workspaceRouter.post(
    "/",
    authMiddleware,
    workspaceController.create
)

export default workspaceRouter
