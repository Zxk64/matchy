import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';


import pool from './config/db.js'; 
import './config/mongo.js'; 
import utilisateursRouter from './routes/utilisateurs.js';
import likesRoutes from './routes/likes.js';      
import matchsRoutes from './routes/matchs.js';   
import notificationsRoutes from "./routes/notifications.js";



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();  


app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json()); 


app.use('/photos', express.static(path.join(__dirname, '../public/photos')));


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/photos'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});


export const upload = multer({ storage: storage });

app.use('/utilisateurs', utilisateursRouter);
app.use('/likes', likesRoutes);      
app.use('/matchs', matchsRoutes);    
app.use("/utilisateurs/notifications", notificationsRoutes);


const port = process.env.PORT || 4000;

app.listen(port, async () => {
  console.log(`Serveur démarré sur http://localhost:${port}`);
  console.log(`URI MongoDB : ${process.env.MONGO_URL ? 'Chargée avec succès' : 'Introuvable'}`);
  
  try {
    await pool.query('SELECT 1');
    console.log(`Connecté à la base de données MySQL : ${process.env.DB_NAME}`);
  } catch (err) {
    console.error('Erreur de connexion à MySQL :', err.message);
  } 
});