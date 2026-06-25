import React from "react";
import { Link, Routes, Route } from "react-router-dom";
import StudentPanel from "./components/StudentPanel";
import TeacherPanel from "./components/TeacherPanel";
import TestPage from "./components/TestPage";
import { Container, Row, Col } from "react-bootstrap";
import "./App.css";

function App() {
  return (
    <Container>
      <header className="custom-header">
        <Link to="/" className="home-logo">
          Exerciții de limba română ca limbă străină
        </Link>
      </header>

      <Row>
        <Col sm={12}>
          <Routes>
            <Route path="/" element={<StudentPanel />} />
            <Route path="/student/:domainId" element={<StudentPanel />} />
            <Route
              path="/student/:domainId/:sectionId"
              element={<StudentPanel />}
            />
            <Route path="/student/test/:testId" element={<TestPage />} />
            <Route path="/gram/profesor" element={<TeacherPanel />} />
          </Routes>
        </Col>
      </Row>
    </Container>
  );
}

export default App;
