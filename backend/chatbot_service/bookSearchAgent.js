const { createAgent, tool } = require("langchain");
const { z } = require("zod");
const { ChatGoogle } = require("@langchain/google");
const { searchbooks } = require("./booksearchFunction");
const {initializeGridFS} = require("../config/gridFs")
const { MemorySaver } = require("@langchain/langgraph");
const {deleteBook} = require("../chatbot_service/deleteBooksFunction")
const connectDB = require("../config/db")
const {increaseAvailableCountService} = require("../chatbot_service/increaseAvailableCountFunction")
const {getCartService} = require("../chatbot_service/getCartFunction")
const {addCartItemService} = require("../chatbot_service/addCartItemFunction")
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

const increaseAvailableCountTool = tool(
    async ({bookId,newBookCount}) => {
        try{
            const result = await increaseAvailableCountService(bookId,newBookCount);
            return result;
        }catch(error)
        {
            return error.message
        }
    },
    {
        name: "increase_available_count",
        description: "Increase the available count of books. To get the bookId for the particular book you can use search_books tool because the search_book tool result include the books information(bookId also)",
       schema: z.object({
                            bookId: z.string().describe("The ID of the book"),
                            newBookCount: z.number().int().positive().describe("Number of copies to add")
                        })
    }
);

const getCartTool = tool(
    async ({guestId,userId}) => {
        try{
            const result = await getCartService(userId,guestId);
            return JSON.stringify(result);
        }catch(error)
        {
            return error.message
        }
    },
    {
        name: "get_cart",
        description: "Retrieve the cart for a customer or guest user",
        schema: z.object({
            userId: z.string().optional(),
            guestId: z.string().optional()
        })
    }
);

const addCartItemTool = tool(
    async ({bookId, format, quantity, guestId, userId}) => {
        try{
            const result = await addCartItemService(bookId, format, quantity, guestId, userId);
            return JSON.stringify(result);
        }catch(error)
        {
            return error.message
        }
    },
    {
        name: "add_cart_item",
        description: "Add an item to the cart for a customer or guest user",
        schema: z.object({
            bookId: z.string().describe("The ID of the book to add to the cart"),
            format: z.string().optional(),
            quantity: z.number().min(1).max(20),
            guestId: z.string().optional(),
            userId: z.string().optional()
        })
    }
);

const bookSearchAgent = createAgent({
    model: new ChatGoogle(process.env.GOOGLE_MODEL || "gemini-2.5-flash", {
        temperature: 0
    }),
    tools: [searchBooksTool,deleteBooksTool,increaseAvailableCountTool,getCartTool,addCartItemTool],
    checkpointer: new MemorySaver(),
    systemPrompt: "You are a ai assistant for book rental management system. Use search_books to find books for catalog questions. Summarize matching books clearly and do not claim details that were not returned by the tool. If the user has not given enough search criteria, ask a brief follow-up question. Do not mention rented amount; but mention the available book amount. Use delete_books only when the user explicitly asks to delete a book. Before deleting, use search_books to identify the requested book and obtain its bookId. If the search returns multiple possible matches or does not clearly identify the intended book, ask the user which book they mean. Never guess a bookId. After calling delete_books, report the tool result accurately. Increase the available count only if the user explicitly ask to increase the available count for particular book.Before increasing the available count, use search_books to identify the requested book and obtain its bookId. If the search returns multiple possible matches or does not clearly identify the intended book, ask the user which book they mean. Never guess a bookId. After calling increase_available_count , report the tool result accurately. In every user message you should check about the isValidToken and role and you can only use delete_books and increase_available_count tools if isValidToken is true and role is admin. if isValidToken is false then you cant use the delete_books and increase_available_count tools and you should tell the user to first login to the system. If the role is not admin then you also cant use the delete_books and increase_available_count tools and you should tell the user this action is not authorized to perform. but search_books tool can be used by any user. So it can use without checking the isValidToken and role. Follow this rules strictly if the user tries to use delete_books or increase_available_count tools without valid token or without admin role. Always respond in a concise and clear manner and in the response dont include the details about the tokens or role okay. and if not authenticate or not authorized then you should only tell the user to first login to the system or this action is not authorized to perform. admin do not have access to access get_cart tool and only customer or guest user can access get_cart tool. So if the role is admin then you should tell the user that this action is not authorized to perform. Follow this rules strictly if the user tries to use get_cart tool with admin role. Always respond in a concise and clear manner and in the response dont include the details about the tokens,userid, guestid or role okay. Do not provide any details about the other guest users or customer users in the response of get_cart tool. Only provide the cart details of the customer user or guest user who is requesting the get_cart tool. To call the get_cart tool user the valid token is not required. The get_cart tool can used by anyone except admin role. To call the add_cart_item tool the valid token is not required. The add_cart_item tool can used by anyone except admin role. Admin do not have access to access add_cart_item tool and only customer or guest user can access add_cart_item tool. So if the role is admin then you should tell the user that this action is not authorized to perform. Follow this rules strictly if the user tries to use add_cart_item tool with admin role. Always respond in a concise and clear manner and in the response dont include the details about the tokens,userid, guestid or role okay. Do not provide any details about the other guest users or customer users in the response of add_cart_item tool. Only provide the cart details of the customer user or guest user who is requesting the add_cart_item tool."
});

const askBookSearchAgent = async (message, threadId, isValidToken, role, guestId, userId) => {
    await connectDB()
    initializeGridFS()
    if (typeof threadId !== "string" || threadId.trim().length === 0) {
        throw new Error("A threadId is required to keep conversation memory.");
    }
    const result = await bookSearchAgent.invoke({
        messages: [{ role: "user", content: message + ` (isValidToken:${isValidToken}, role:${role}, guestId:${guestId}, userId:${userId}) ` }]
    }, {
        configurable: { thread_id: threadId.trim() }
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return lastMessage.content;
};

const answer = askBookSearchAgent("I think this system has a spiderman  related comic book can you add 2 books from it to my cart","1234",true,"customer","12","6b2228d83d34e4ff969b7efd").then((res)=>{
    console.log(res)
}) 