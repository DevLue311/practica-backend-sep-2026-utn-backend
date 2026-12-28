import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

export const WORKSPACES_COLLECTION_NAME = "workspaces";

const Workspace = mongoose.model(WORKSPACES_COLLECTION_NAME, workspaceSchema);

export default Workspace;