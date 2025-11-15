import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { hallTicketAPI, examAPI } from '../services/api';

const Dashboard = () => {
  const { student } = useStudent();
  const [hallTickets, setHallTickets] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (student) {
          const [ticketsResponse, examsResponse] = await Promise.all([
            hallTicketAPI.getByStudent(student.studentId),
            examAPI.getAll()
          ]);
          setHallTickets(ticketsResponse.data.data || []);
          setExams(examsResponse.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [student]);

  const upcomingExams = exams.filter(exam => new Date(exam.date) > new Date());
  const completedExams = hallTickets.filter(ticket => ticket.isUsed);
  const activeTickets = hallTickets.filter(ticket => !ticket.isUsed);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold">Dashboard</h1>
          <p className="text-muted">Welcome back, {student?.name}!</p>
        </div>
        <div>
          <Badge bg="light" text="dark" className="fs-6">
            ID: {student?.studentId}
          </Badge>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Stats Cards */}
      <Row className="mb-5">
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100 text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-primary mb-2">
                <i className="fas fa-calendar-alt fa-2x"></i>
              </div>
              <Card.Title className="h3">{upcomingExams.length}</Card.Title>
              <Card.Text className="text-muted">Upcoming Exams</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100 text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-success mb-2">
                <i className="fas fa-ticket-alt fa-2x"></i>
              </div>
              <Card.Title className="h3">{activeTickets.length}</Card.Title>
              <Card.Text className="text-muted">Active Hall Tickets</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100 text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-warning mb-2">
                <i className="fas fa-check-circle fa-2x"></i>
              </div>
              <Card.Title className="h3">{completedExams.length}</Card.Title>
              <Card.Text className="text-muted">Completed Exams</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100 text-center border-0 shadow-sm">
            <Card.Body>
              <div className="text-info mb-2">
                <i className="fas fa-book fa-2x"></i>
              </div>
              <Card.Title className="h3">{exams.length}</Card.Title>
              <Card.Text className="text-muted">Total Exams</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col lg={6} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="fas fa-ticket-alt me-2"></i>
                Recent Hall Tickets
              </h5>
            </Card.Header>
            <Card.Body>
              {hallTickets.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-ticket-alt fa-3x text-muted mb-3"></i>
                  <p className="text-muted">No hall tickets generated yet.</p>
                  <Button as={Link} to="/halltickets" variant="outline-primary">
                    Generate Hall Ticket
                  </Button>
                </div>
              ) : (
                <>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Exam</th>
                        <th>Set</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {hallTickets.slice(0, 5).map(ticket => (
                        <tr key={ticket._id}>
                          <td>
                            <div className="fw-bold">{ticket.exam?.examName}</div>
                            <small className="text-muted">{ticket.exam?.subject}</small>
                          </td>
                          <td>
                            <Badge bg="secondary">{ticket.examSet}</Badge>
                          </td>
                          <td>
                            <Badge bg={ticket.isUsed ? 'success' : 'warning'}>
                              {ticket.isUsed ? 'Used' : 'Active'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  <div className="text-center">
                    <Button as={Link} to="/halltickets" variant="outline-primary" size="sm">
                      View All Tickets
                    </Button>
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">
                <i className="fas fa-calendar me-2"></i>
                Upcoming Exams
              </h5>
            </Card.Header>
            <Card.Body>
              {upcomingExams.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-calendar fa-3x text-muted mb-3"></i>
                  <p className="text-muted">No upcoming exams scheduled.</p>
                </div>
              ) : (
                <>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Exam Name</th>
                        <th>Date</th>
                        <th>Subject</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingExams.slice(0, 5).map(exam => (
                        <tr key={exam._id}>
                          <td className="fw-bold">{exam.examName}</td>
                          <td>
                            {new Date(exam.date).toLocaleDateString()}
                            <br />
                            <small className="text-muted">
                              {exam.duration} mins
                            </small>
                          </td>
                          <td>{exam.subject}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  <div className="text-center">
                    <Button as={Link} to="/exams" variant="outline-success" size="sm">
                      View All Exams
                    </Button>
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Card className="mt-4 shadow-sm">
        <Card.Header>
          <h5 className="mb-0">
            <i className="fas fa-bolt me-2"></i>
            Quick Actions
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3} className="text-center mb-3">
              <Button as={Link} to="/exams" variant="outline-primary" className="w-100 py-3">
                <i className="fas fa-book fa-2x mb-2"></i>
                <br />
                View Exams
              </Button>
            </Col>
            <Col md={3} className="text-center mb-3">
              <Button as={Link} to="/halltickets" variant="outline-success" className="w-100 py-3">
                <i className="fas fa-ticket-alt fa-2x mb-2"></i>
                <br />
                Hall Tickets
              </Button>
            </Col>
            <Col md={3} className="text-center mb-3">
              <Button as={Link} to="/verify" variant="outline-warning" className="w-100 py-3">
                <i className="fas fa-qrcode fa-2x mb-2"></i>
                <br />
                Verify Ticket
              </Button>
            </Col>
            <Col md={3} className="text-center mb-3">
              <Button 
                variant="outline-info" 
                className="w-100 py-3"
                onClick={() => window.print()}
              >
                <i className="fas fa-print fa-2x mb-2"></i>
                <br />
                Print
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;