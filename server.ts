import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Supabase Setup
  const supabaseUrl = process.env.SUPABASE_URL || "https://mvouugwcssvnzvetmyoe.supabase.co";
  const supabaseKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_KW93yI_FcfH0brg8S15CcA_GgFLr063";
  const supabase = createClient(supabaseUrl, supabaseKey);

  // API Route for Enquiry Form
  app.post("/api/enquiry", async (req, res) => {
    try {
      const { name, course, board, mobile, message, source = "Admission Form" } = req.body;
      
      // 1. Save to Supabase (Optional, keeping it for redundancy)
      try {
        const { error: supabaseError } = await supabase
          .from('enquiries')
          .insert([
            { 
              name, 
              course, 
              board, 
              mobile, 
              message, 
              source,
              created_at: new Date().toISOString()
            }
          ]);
        if (supabaseError) console.error("Supabase Error (logged but continuing):", supabaseError.message);
      } catch (e) {
        console.error("Supabase Exception:", e);
      }

      // 2. Save to Google Sheets (New Requirement)
      // Using the provided Deployment ID URL
      const googleSheetsUrl = "https://script.google.com/macros/s/AKfycbwg7tW8LoMziGx8HpsjgWZNqpXXtY_CeBcsgvH8kjshFeA9R8-9QaslhXwGAI1iAtHN/exec";
      
      try {
        // We send a more comprehensive payload to ensure the Google Script catches the right keys
        const sheetResponse = await fetch(googleSheetsUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            studentName: name,
            className: course, // Matches data.className in Apps Script
            board: board,
            mobile: mobile,
            // Keeping these for backward compatibility or other potential script versions
            name: name,
            course: course,
            class: course,
            message: message || "No message",
            source: source,
            timestamp: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' })
          }),
        });

        if (!sheetResponse.ok) {
          const errorText = await sheetResponse.text();
          console.error("Google Sheets Error:", errorText);
        } else {
          console.log("Successfully added to Google Sheets");
        }
      } catch (sheetError) {
        console.error("Google Sheets Fetch Error:", sheetError);
      }

      console.log(`Successfully processed ${source} for:`, name);
      res.status(200).json({ success: true, message: "Submitted successfully" });
    } catch (error: any) {
      console.error("General Error:", error.message);
      res.status(500).json({ success: false, message: `Server Error: ${error.message}` });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
