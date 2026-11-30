import mongoose from "mongoose";


const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Note title is required"],
            
            // Remove unnecessary leading and trailing whitespace.
            trim: true,

            // Prevent excessively long note titles that could cause database issues or UI problems.
            maxlength: [150, "Title cannot exceed 150 charactesr"],
        },

        content: {
            type: String,
            required: [true, "Note content is required"],

            trim: true,

            maxlength: [50000, "Content cannot exceed 50000 characters"],
        },
    },
    { timestamps: true } // createdAt and updatedAt fields will be automatically added to the schema
)

const Note = mongoose.model("Note", noteSchema);

export default Note;