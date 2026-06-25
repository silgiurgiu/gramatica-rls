import React from "react";
import { Card, Button } from "react-bootstrap";

const Penfriend = (props) => {
  const { foto, nume, varsta, ocupatie, email } = props; // Destructurare props

  const stil = {
    card: { width: "18rem", margin: "5px" },
    text: { fontSize: "0.8rem" },
  };

  return (
    <Card style={stil.card}>
      <Card.Img variant="top" src={foto} />
      <Card.Body>
        <Card.Title>{nume.toUpperCase()}</Card.Title>
        <Card.Text style={stil.text}>{varsta}</Card.Text>
        <Card.Text style={stil.text}>
          Ocupație: {ocupatie}. Email: {email}.
        </Card.Text>
        <Button variant="primary">Descriere</Button>
      </Card.Body>
    </Card>
  );
};

export default Penfriend;
