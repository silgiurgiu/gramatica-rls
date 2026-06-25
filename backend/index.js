import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import path from "path";
import { fileURLToPath } from "url";
import fire from "./init.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
} from "firebase/firestore";

const port = 5050;
const app = express();
app.use(cors());
app.use(fileUpload());
app.use(express.static("files"));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.json());

const db = getFirestore(fire);

app.post("/adaug", async (req, res) => {
  //  Extrag numele fisierului
  const numeFisier = req.files.fisier.name;
  req.body.foto = numeFisier; //  Adaug in "req.body" campul
  const docRef = await addDoc(collection(db, "penfriend"), req.body);
  const id = docRef.id;

  //  Transfer fisierul in directorul /imagini
  const fisierPrimit = req.files.fisier;
  const cale = __dirname + "/../public/imagini/" + numeFisier; //  Se va edita după generarea versiunii finale!
  fisierPrimit.mv(cale);
  res.status(200).send(JSON.stringify({ mesaj: "Adăugare reușita.", id }));
});

app.get("/home", async (req, res) => {
  const listacfr = await getDocs(collection(db, "penfriend"));
  let listaNoua = await listaf.docs.map((item) => {
    let penfriend = item.data(); //  Creez un obiect nou
    penfriend.id = item.id; // adaug ID-ul
    return penfriend;
  });
  res.status(200).send(JSON.stringify(listaNoua));
});

app.listen(port, () => {
  console.log(`Serverul așteaptă comenzi pe portul ${port}`);
});
