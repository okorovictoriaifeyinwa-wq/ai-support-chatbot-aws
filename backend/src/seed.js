import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import Admin from "./models/Admin.js";
import Faq from "./models/Faq.js";

dotenv.config();

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

async function seed() {
  await connectDB();

  const existing = await Admin.findOne({ email: ADMIN_EMAIL });
  if (!existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await Admin.create({ email: ADMIN_EMAIL, passwordHash, name: "Support Admin" });
    console.log(`Created admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else {
    console.log("Admin user already exists, skipping.");
  }

  const faqCount = await Faq.countDocuments();
  if (faqCount === 0) {
    await Faq.insertMany([
      {
        question: "What are your support hours?",
        answer: "Our support team is available Monday to Friday, 9am to 6pm WAT. Outside these hours, leave a message and we'll respond the next business day.",
        category: "general",
      },
      {
        question: "How do I reset my password?",
        answer: "Go to the login page and click 'Forgot password'. You'll receive a reset link by email within a few minutes.",
        category: "account",
      },
      {
        question: "How do I cancel my subscription?",
        answer: "You can cancel anytime from Account Settings > Billing > Cancel Plan. Your access continues until the end of the current billing period.",
        category: "billing",
      },
    ]);
    console.log("Seeded 3 starter FAQs.");
  } else {
    console.log("FAQs already exist, skipping.");
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
