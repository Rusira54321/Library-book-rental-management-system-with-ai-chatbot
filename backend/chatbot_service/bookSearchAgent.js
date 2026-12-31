const { createAgent, tool } = require("langchain");
const { z } = require("zod");
const { ChatGoogle } = require("@langchain/google");
const { searchbooks } = require("./booksearchFunction");
const {initializeGridFS} = require("../config/gridFs")
const { MemorySaver } = require("@langchain/langgraph");
const {deleteBook} = require("../chatbot_service/deleteBooksFunction")
const connectDB = require("../config/db")
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });



const searchBooksTool = tool(
    async ({ search, category, format, availability }) => {
        try{
        const result = await searchbooks(search, category, format, availability);
        return JSON.stringify(result);
        }catch(error)
        {
            return error.message
        }
    },
    {
        name: "search_books",
        description: "Search the library catalog by title, author, or description, and optionally filter by category, format, and availability. If this return empty then use empty search so you can get full books in the system",
        schema: z.object({
            search: z.string().optional().describe("Words to match in a book title, author, or description"),
            category: z.enum(["fiction", "non-fiction", "academic", "comics", "biography", "textbook"]).optional(),
            format: z.enum(["hardcover", "paperback", "e-book"]).optional(),
            availability: z.enum(["available", "all"]).optional()
        })
    }
);

const deleteBooksTool = tool(
    async ({bookId}) => {
        try{
            const result = await deleteBook(bookId);
            return result;
        }catch(error)
        {
            return error.message
        }
    },
    {
        name: "delete_books",
        description: "Delete the books by using bookId. To get the bookId for the particular book you can use search_books tool because the search_book tool result include the books information(bookId also)",
        schema: z.object({
              bookId: z.string().describe("The ID of the book")
        })
    }
);

const bookSearchAgent = createAgent({
    model: new ChatGoogle(process.env.GOOGLE_MODEL || "gemini-2.5-flash", {
        temperature: 0
    }),
    tools: [searchBooksTool,deleteBooksTool],
    checkpointer: new MemorySaver(),
    systemPrompt: "You help users with the library catalog. Use search_books to find books for catalog questions. Summarize matching books clearly and do not claim details that were not returned by the tool. If the user has not given enough search criteria, ask a brief follow-up question. Do not mention rented amount; but mention the available book amount. Use delete_books only when the user explicitly asks to delete a book. Before deleting, use search_books to identify the requested book and obtain its bookId. If the search returns multiple possible matches or does not clearly identify the intended book, ask the user which book they mean. Never guess a bookId. After calling delete_books, report the tool result accurately."
});

const askBookSearchAgent = async (message, threadId) => {
    await connectDB()
    initializeGridFS()
    if (typeof threadId !== "string" || threadId.trim().length === 0) {
        throw new Error("A threadId is required to keep conversation memory.");
    }
    const result = await bookSearchAgent.invoke({
        messages: [{ role: "user", content: message }]
    }, {
        configurable: { thread_id: threadId.trim() }
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return lastMessage.content;
};

const answer = askBookSearchAgent("Can you delete the book realted to the marvel comics","1234").then((res)=>{
    console.log(res)
})




