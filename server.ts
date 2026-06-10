import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import crypto from "crypto";

// Internal key for decryption (this would ideally be from process.env.SECRET_MASTER_KEY)
const SECRET_MASTER_KEY = process.env.SECRET_MASTER_KEY || "SuperSecretMasterKey123!";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Memory Decryption Route
  app.post("/api/trigger-sms", (req, res) => {
    const { targetNumber, encryptedToken, message } = req.body;
    
    if (!targetNumber || !encryptedToken || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      // Simulate decryption of the token in RAM (Memory Flash Protocol)
      // For this demo, let's assume the encryptedToken is simply base64 encoded for demonstration,
      // or we just decrypt it if we had a real cipher. We will simulate it properly.
      let decryptedToken: string;
      try {
        const buffer = Buffer.from(encryptedToken, 'base64');
        const text = buffer.toString('utf-8');
        // Simple mock validation
        if (!text.includes('token_')) {
            throw new Error("Invalid format");
        }
        decryptedToken = text;
      } catch(e) {
        // [CRITICAL ERROR: Token Decryption Failed]
        console.error("[CRITICAL ERROR: Token Decryption Failed]");
        return res.status(403).json({ error: "[CRITICAL ERROR: Token Decryption Failed]" });
      }

      console.log(`Sending SMS to ${targetNumber} via provider using token: ${decryptedToken.slice(0, 5)}...`);
      // Simulating API request to SMS Provider here...
      
      // Wipe the token from memory
      decryptedToken = "";

      return res.json({ success: true, message: "SMS triggered successfully" });
    } catch (e: any) {
      return res.status(500).json({ error: e.message });
    }
  });

  // API to fetch initial config / handle other things

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
