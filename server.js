
import express from "express";
import multer from "multer";
import cors from "cors";
import OpenAI, { toFile } from "openai";
import rateLimit from "express-rate-limit";

const app = express();

app.use(cors({
  origin: "https://andnolacio-hub.github.io"
}));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const limite = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5
});

app.get("/", (req, res) => {
  res.send("OrnoPlant Pro - Servidor ativo 🌿");
});

app.post("/api/jardim", limite, upload.single("foto"), async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ erro: "Chave de IA não configurada." });
    }

    if (!req.file) {
      return res.status(400).json({ erro: "Envie uma foto do jardim." });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const estilo = req.body.estilo || "tropical";
    const plantas = req.body.plantas || "plantas ornamentais";

    const imagem = await toFile(
      req.file.buffer,
      req.file.originalname,
      { type: req.file.mimetype }
    );

    const resultado = await openai.images.edit({
      model: "gpt-image-2",
      image: imagem,
      prompt: `Transforme esta fotografia em um projeto profissional de paisagismo.
      Estilo: ${estilo}.
      Plantas desejadas: ${plantas}.
      Preserve a arquitetura, muros, pisos, piscina e estruturas existentes.
      Não coloque plantas sobre áreas de circulação.
      Crie uma imagem realista, mantendo o enquadramento original.`
    });

    res.json({
      imagem: resultado.data[0].b64_json,
      mensagem: "Projeto criado com inteligência artificial!"
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Não foi possível criar o jardim. Verifique a configuração da IA."
    });
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("OrnoPlant Pro ativo na porta " + PORT);
});
