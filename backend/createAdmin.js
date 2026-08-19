const bcrypt = require("bcryptjs");
const db = require("./database");

const username = "admin";
const password = "baby123";

const hashedPassword = bcrypt.hashSync(password, 10);

const statement = db.prepare(`
    INSERT INTO admins (username, password)
    VALUES (?, ?)
`);

try {
    statement.run(username, hashedPassword);

    console.log("Admin account created successfully!");
    console.log("Username:", username);
    console.log("Password:", password);
} catch (error) {
    console.error("Failed to create admin:", error.message);
}




