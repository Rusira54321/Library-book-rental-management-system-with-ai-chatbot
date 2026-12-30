// Adds the initial demo book records to the database.
const {getBucket} =require("../config/gridFs")
const Book = require("../models/book");

const books = [
    {
        "title": "The Silent Patient",
        "author": "Alex Michaelides",
        "description": "A psychological thriller about a woman who stops speaking after a violent incident and the therapist trying to understand her silence.",
        "category": "fiction",
        "format": "paperback",
        "availableCopiesCount": 8
    },
    {
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "description": "A classic novel exploring ambition, wealth, love and the American dream through the life of Jay Gatsby.",
        "category": "fiction",
        "format": "hardcover",
        "availableCopiesCount": 6
    },
    {
        "title": "To Kill a Mockingbird",
        "author": "Harper Lee",
        "description": "A coming of age story about justice, compassion and prejudice in a small southern town.",
        "category": "fiction",
        "format": "paperback",
        "availableCopiesCount": 7
    },
    {
        "title": "1984",
        "author": "George Orwell",
        "description": "A dystopian novel about surveillance, censorship and individual freedom under an authoritarian government.",
        "category": "fiction",
        "format": "e-book",
        "availableCopiesCount": 10
    },
    {
        "title": "Pride and Prejudice",
        "author": "Jane Austen",
        "description": "A classic story following Elizabeth Bennet as she navigates family expectations, social class and relationships.",
        "category": "fiction",
        "format": "paperback",
        "availableCopiesCount": 5
    },
    {
        "title": "Educated",
        "author": "Tara Westover",
        "description": "A memoir about a young woman who grows up in an isolated family and pursues education.",
        "category": "biography",
        "format": "paperback",
        "availableCopiesCount": 4
    },
    {
        "title": "Long Walk to Freedom",
        "author": "Nelson Mandela",
        "description": "The autobiography of Nelson Mandela describing his life and the struggle against apartheid.",
        "category": "biography",
        "format": "hardcover",
        "availableCopiesCount": 3
    },
    {
        "title": "The Diary of a Young Girl",
        "author": "Anne Frank",
        "description": "A personal diary recording the experiences and thoughts of a Jewish teenager during World War II.",
        "category": "biography",
        "format": "paperback",
        "availableCopiesCount": 6
    },
    {
        "title": "Steve Jobs",
        "author": "Walter Isaacson",
        "description": "A biography describing the life, work and leadership of Apple co-founder Steve Jobs.",
        "category": "biography",
        "format": "hardcover",
        "availableCopiesCount": 4
    },
    {
        "title": "Wings of Fire",
        "author": "A. P. J. Abdul Kalam",
        "description": "An autobiography about the childhood, education and scientific career of A. P. J. Abdul Kalam.",
        "category": "biography",
        "format": "paperback",
        "availableCopiesCount": 5
    },
    {
        "title": "Introduction to Algorithms",
        "author": "Thomas H. Cormen",
        "description": "A comprehensive textbook covering algorithm design, analysis and common computer science techniques.",
        "category": "academic",
        "format": "hardcover",
        "availableCopiesCount": 4
    },
    {
        "title": "Clean Code",
        "author": "Robert C. Martin",
        "description": "A software development book explaining practices for writing readable, maintainable and reliable code.",
        "category": "academic",
        "format": "paperback",
        "availableCopiesCount": 5
    },
    {
        "title": "Database System Concepts",
        "author": "Abraham Silberschatz",
        "description": "A textbook introducing database architecture, relational models, SQL, transactions and database design.",
        "category": "academic",
        "format": "hardcover",
        "availableCopiesCount": 3
    },
    {
        "title": "Computer Networking",
        "author": "Andrew S. Tanenbaum",
        "description": "A textbook explaining computer networks, protocols, network architecture and communication systems.",
        "category": "academic",
        "format": "paperback",
        "availableCopiesCount": 4
    },
    {
        "title": "Operating System Concepts",
        "author": "Abraham Silberschatz",
        "description": "An academic introduction to operating system structures, processes, memory management and storage.",
        "category": "academic",
        "format": "hardcover",
        "availableCopiesCount": 3
    },
    {
        "title": "One Piece Volume 1",
        "author": "Eiichiro Oda",
        "description": "The first volume of a comic adventure following a young pirate searching for a legendary treasure.",
        "category": "comics",
        "format": "paperback",
        "availableCopiesCount": 9
    },
    {
        "title": "Batman: Year One",
        "author": "Frank Miller",
        "description": "A graphic novel retelling the early days of Batman and his efforts to protect Gotham City.",
        "category": "comics",
        "format": "paperback",
        "availableCopiesCount": 4
    },
    {
        "title": "Spider-Man: Blue",
        "author": "Jeph Loeb",
        "description": "A graphic novel reflecting on Peter Parker, his relationships and memories of his early life as Spider-Man.",
        "category": "comics",
        "format": "hardcover",
        "availableCopiesCount": 3
    },
    {
        "title": "Atomic Habits",
        "author": "James Clear",
        "description": "A practical self-help book about building useful habits and improving through small consistent changes.",
        "category": "non-fiction",
        "format": "paperback",
        "availableCopiesCount": 8
    },
    {
        "title": "The Power of Now",
        "author": "Eckhart Tolle",
        "description": "A self-help book discussing mindfulness, present awareness and ways to reduce unnecessary mental distress.",
        "category": "non-fiction",
        "format": "e-book",
        "availableCopiesCount": 7
    }
];

const escapeXml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[character]));

const uploadCover = (bucket, title) => new Promise((resolve, reject) => {
    const safeTitle = escapeXml(title);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 420 600"><rect width="420" height="600" fill="#263b50"/><rect x="24" y="24" width="372" height="552" fill="none" stroke="#d8c49a" stroke-width="3"/><text x="210" y="270" text-anchor="middle" font-family="Arial" font-size="28" fill="#ffffff">${safeTitle}</text><text x="210" y="330" text-anchor="middle" font-family="Arial" font-size="16" fill="#d8c49a">LIBRARY COLLECTION</text></svg>`;
    const stream = bucket.openUploadStream(`${title.replace(/[^a-z0-9]/gi, "_")}.svg`, { metadata: { contentType: "image/svg+xml" } });
    stream.once("error", reject);
    stream.once("finish", () => resolve(stream.id));
    stream.end(Buffer.from(svg));
});

const seedBooks = async () => {
    try {
        const bucket = getBucket()
        let added = 0;
        for (const item of books) 
        {
            const title = item.title.toLowerCase();
            if (await Book.findOne({ title })) 
            {
                continue;
            }
            const coverImage = await uploadCover(bucket, item.title);
            try {
                await Book.create({ ...item, title, coverImage });
                added += 1;
            } catch (error) {
                await bucket.delete(coverImage).catch(() => {});
                throw error;
            }
        }
        console.log(`${added} demo books added`);
    } catch (error) {
        console.error("Book seeding failed:", error.message);
        process.exitCode = 1;
    } 
};

module.exports = {seedBooks}
