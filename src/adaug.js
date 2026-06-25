import React, { useState } from "react";
import { Form, Container, Button } from "react-bootstrap";

const Adaug = (props) => {
  const [foto, setFoto] = useState("");
  const [nume, setNume] = useState("");
  const [varsta, setVarsta] = useState("");
  const [ocupatie, setOcupatie] = useState("");
  const [email, setEmail] = useState("");

  const tratezSubmit = (evt) => {
    evt.preventDefault();
    const penfriend = {
      foto: `imagini/${foto}`,
      nume,
      varsta,
      ocupatie,
      email,
    };
    props.transmit(penfriend); // Transmit spre <App /> obiectul penfriend
    // Golesc controalele formularului
    setFoto("");
    setNume("");
    setVarsta("");
    setOcupatie("");
    setEmail("");
  };

  const stil = {
    marginTop: "2rem",
    backgroundColor: "#ddd",
    padding: "20px",
    width: "750px",
  };

  return (
    <Container style={stil}>
      <Form onSubmit={tratezSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Nume:</Form.Label>
          <Form.Control
            type="text"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Denumire imagine:</Form.Label>
          <Form.Control
            type="text"
            value={foto}
            onChange={(e) => setFoto(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Varsta:</Form.Label>
          <Form.Control
            type="text"
            value={varsta}
            onChange={(e) => setVarsta(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Ocupatie:</Form.Label>
          <Form.Control
            type="text"
            value={ocupatie}
            onChange={(e) => setOcupatie(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Email:</Form.Label>
          <Form.Control
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Form.Group>

        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </Container>
  );
};

export default Adaug;
