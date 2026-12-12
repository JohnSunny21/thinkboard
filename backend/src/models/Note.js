import mongoose from "mongoose";


const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Note title is required"],
            
            // Remove unnecessary leading and trailing whitespace.
            trim: true,
            minlength: [1, "Title cannot be empty."],

            // Prevent excessively long note titles that could cause database issues or UI problems.
            maxlength: [150, "Title cannot exceed 150 charactesr"],
        },

        content: {
            type: String,
            required: [true, "Note content is required"],

            trim: true,
            minlength: [1, "Content cannot be empty."],

            maxlength: [50000, "Content cannot exceed 50000 characters"],
        },

        isFavorite: {
            type: Boolean,
            default: false,
        },

        // Each note must belong to a registered user.
        owner:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Note owner is required."],
            index: true,
        },
    },
    { timestamps: true } // createdAt and updatedAt fields will be automatically added to the schema
)

const Note = mongoose.model("Note", noteSchema);

export default Note;