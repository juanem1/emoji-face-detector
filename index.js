import express from 'express';
import multer from 'multer';
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import { Agent, run } from '@openai/agents';
import { PROMPT } from './prompt.js'

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const agent = new Agent({
  name: 'Emoji Face Detector',
  instructions: PROMPT,
});


app.post('/classify', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'no file' });
    }
    const mime = req.file.mimetype || 'image/jpeg';
    const b64Image = req.file.buffer.toString('base64');
    const messages = [{
      role: 'user',
      content: [{
        type: 'input_image',
        image: `data:${mime};base64,${b64Image}`,
        providerData: { detail: 'auto'},
      }]
    }];
    const result = await run(agent, messages);
    const emoji = (result.finalOutput || '').trim();
    res.json({ emoji });
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});
