import React from "react";
import ListGroup from "react-bootstrap/ListGroup";
import { NavLink } from "react-router-dom";

const Navi = () => {
  const activ = { fontWeight: "bold", color: "red" };
  const stilLink = {
    color: "#404040",
    textDecoration: "none",
  };

  return (
    <ListGroup className="mt-5">
      <ListGroup.Item>
        <NavLink
          to="/"
          exact
          style={({ location }) =>
            location && location.pathname === "/" ? activ : stilLink
          }
        >
          Home
        </NavLink>
      </ListGroup.Item>
      <ListGroup.Item>
        <NavLink
          to="/Ascultare"
          style={({ location }) =>
            location && location.pathname === "/Ascultare" ? activ : stilLink
          }
        >
          Ascultare
        </NavLink>
      </ListGroup.Item>
      <ListGroup.Item>
        <NavLink
          to="/Gram"
          style={({ location }) =>
            location && location.pathname === "/Gram" ? activ : stilLink
          }
        >
          Gramatică
        </NavLink>
      </ListGroup.Item>
    </ListGroup>
  );
};

export default Navi;

/*
import React from "react";
import ListGroup from "react-bootstrap/ListGroup";
import { Link, NavLink } from "react-router-dom";

const Navi = () => {
  const activ = { fontWeight: "bold", color: "red" };
  const stilLink = {
    color: "#404040",
    textDecoration: "none"
  };

  return (
    <ListGroup className="mt-5">
      <ListGroup.Item>
        <NavLink to="/" exact style={({ isActive }) => (isActive ? activ : stilLink)}>
          Home
        </NavLink>
      </ListGroup.Item>
      <ListGroup.Item>
        <NavLink to="/Ascultare" style={({ isActive }) => (isActive ? activ : stilLink)}>
          Ascultare
        </NavLink>
      </ListGroup.Item>
      <ListGroup.Item>
        <NavLink to="/Gram" style={({ isActive }) => (isActive ? activ : stilLink)}>
          Gramatică
        </NavLink>
      </ListGroup.Item>
    </ListGroup>
  );
};

export default Navi;*/
