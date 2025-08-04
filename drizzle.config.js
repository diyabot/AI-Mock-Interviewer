import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./utils/schema.js",
  dialect: 'postgresql',
  dbCredentials: {
    url: 'postgresql://neondb_owner:npg_HcxuZ1IGq4Rz@ep-empty-shadow-a5410lvr-pooler.us-east-2.aws.neon.tech/mock-interviewer?sslmode=require',
  }
});
