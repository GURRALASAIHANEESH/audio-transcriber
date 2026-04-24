import { config } from "dotenv";
config({ path: ".env.local" });

// Verify env is actually loaded before touching the database
if (!process.env.DATABASE_URL) {
    console.error("ERROR: DATABASE_URL is not set. Check your .env.local file.");
    process.exit(1);
}

const ADMIN_EMAIL = "admin@transcriber.app";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

async function seed() {
    // Dynamic import — runs AFTER dotenv has loaded .env.local
    const { auth } = await import("../src/lib/auth");

    try {
        await auth.api.signUpEmail({
            body: {
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD,
                name: "Admin",
            },
        });

        console.log("Admin account created successfully.");
        console.log(`  Email: ${ADMIN_EMAIL}`);
        console.log(`  Password: ${ADMIN_PASSWORD}`);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (message.includes("already") || message.includes("exists")) {
            console.log("Admin account already exists. Skipping.");
        } else {
            throw err;
        }
    }

    process.exit(0);
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});