import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import Penfriend from "./penfriend";

const Listafr = (props) => {
  const lista = props.listafr.map((item) => {
    return (
      <Col key={item.id}>
        <Penfriend
          foto={item.foto}
          nume={item.nume}
          varsta={item.varsta}
          ocupatie={item.ocupatie}
          email={item.email}
        />
      </Col>
    );
  });

  return (
    <Container>
      <Row xs="auto" className="justify-content-sm-center">
        {lista}
      </Row>
    </Container>
  );
};

export default Listafr;
