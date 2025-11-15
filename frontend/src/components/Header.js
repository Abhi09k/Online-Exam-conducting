import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';

const Header = () => {
  const { student, logout } = useStudent();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="no-print">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          🎓 Exam Management System
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {student && (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/dashboard" 
                  className={location.pathname === '/dashboard' ? 'active fw-bold' : ''}
                >
                  Dashboard
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/exams" 
                  className={location.pathname === '/exams' ? 'active fw-bold' : ''}
                >
                  Exams
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/halltickets" 
                  className={location.pathname === '/halltickets' ? 'active fw-bold' : ''}
                >
                  Hall Tickets
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/verify" 
                  className={location.pathname === '/verify' ? 'active fw-bold' : ''}
                >
                  Verify Ticket
                  <Nav.Link as={Link} to="/eligible-candidates" 
  className={location.pathname === '/eligible-candidates' ? 'active fw-bold' : ''}>
  <i className="fas fa-user-check me-1"></i>
  Eligible Candidates
</Nav.Link>
<Nav.Link as={Link} to="/online-exam" 
  className={location.pathname === '/online-exam' ? 'active fw-bold' : ''}>
  <i className="fas fa-laptop-code me-1"></i>
  Online Exam
</Nav.Link>
                </Nav.Link>
              </>
            )}
          </Nav>
          <Nav>
            {student ? (
              <>
                <Navbar.Text className="me-3">
                  Welcome, <strong>{student.name}</strong>
                </Navbar.Text>
                <Button 
                  variant="outline-light" 
                  size="sm" 
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/" 
                  className={location.pathname === '/' ? 'active fw-bold' : ''}
                >
                  Login
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/register" 
                  className={location.pathname === '/register' ? 'active fw-bold' : ''}
                >
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;