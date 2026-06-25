import React, { useState } from "react";
import { Container } from "react-bootstrap";
import Listafr from "./listafr";
import Adaug from "./adaug";

const Home = () => {
  const [lista, setLista] = useState([]);

  const adaug = (penfriend) => {
    const d = new Date();
    penfriend.id = d.getTime(); // O soluție pentru generarea id-urilor distincte
    setLista([...lista, penfriend]);
  };

  return (
    <>
      <Container>
        <h1>Exersați limba română cu vorbitori nativi</h1>
      </Container>
      <Listafr listafr={lista} />
      <Container>
        <Adaug transmit={adaug} />
      </Container>
    </>
  );
};

export default Home;
