import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Form, 
  Row, 
  Col, 
  Table, 
  Modal, 
  Badge, 
  Alert,
  Spinner 
} from 'react-bootstrap';
// Removed unused QRCode import - using QRCodeSVG from qrcode.react instead
import { QRCodeSVG } from 'qrcode.react';
import { hallTicketAPI, examAPI, studentAPI } from '../services/api';
import { useStudent } from '../context/StudentContext';

const HallTicketGenerator = () => {
  const { student } = useStudent();
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [hallTickets, setHallTickets] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [showQRModal, setShowQRModal] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [examsResponse, studentsResponse] = await Promise.all([
          examAPI.getAll(),
          studentAPI.getAll()
        ]);
        
        setExams(examsResponse.data.data || []);
        setStudents(studentsResponse.data.data || []);

        if (student) {
          const ticketsResponse = await hallTicketAPI.getByStudent(student.studentId);
          setHallTickets(ticketsResponse.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [student]);

  const handleGenerateTicket = async () => {
    if (!selectedExam || !selectedStudent) {
      setError('Please select both student and exam');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await hallTicketAPI.generate(selectedStudent, selectedExam);
      setCurrentTicket(response.data.data);
      setShowQRModal(true);
      
      // Refresh the data to show the new ticket
      const [examsResponse, studentsResponse, ticketsResponse] = await Promise.all([
        examAPI.getAll(),
        studentAPI.getAll(),
        student ? hallTicketAPI.getByStudent(student.studentId) : Promise.resolve({ data: { data: [] } })
      ]);
      
      setExams(examsResponse.data.data || []);
      setStudents(studentsResponse.data.data || []);
      setHallTickets(ticketsResponse.data.data || []);
      
      // Reset selections
      setSelectedExam('');
      setSelectedStudent('');
    } catch (error) {
      console.error('Error generating hall ticket:', error);
      setError(error.response?.data?.message || 'Error generating hall ticket');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('hall-ticket-content');
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Hall Ticket - ${currentTicket.student.name}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .hall-ticket { border: 2px solid #000; padding: 20px; background: #f8f9fa; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            .info-row { margin-bottom: 8px; }
            .qr-code { border: 1px solid #ddd; padding: 10px; background: white; display: inline-block; }
            .instructions { background: #e9ecef; padding: 15px; margin-top: 20px; border-left: 4px solid #007bff; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  };

  const HallTicketTemplate = ({ ticket }) => (
    <Card id="hall-ticket-content" className="hall-ticket">
      <Card.Body>
        <div className="header">
          <h4 className="fw-bold mb-2">EXAM HALL TICKET</h4>
          <p className="mb-0 text-muted">Official Examination Admission Card</p>
        </div>
        
        <Row>
          <Col md={8}>
            <div className="info-row">
              <strong>Student ID:</strong> {ticket.student.studentId}
            </div>
            <div className="info-row">
              <strong>Name:</strong> {ticket.student.name}
            </div>
            <div className="info-row">
              <strong>Course:</strong> {ticket.student.course}
            </div>
            <div className="info-row">
              <strong>Semester:</strong> {ticket.student.semester}
            </div>
            <div className="info-row">
              <strong>Roll Number:</strong> {ticket.student.rollNumber}
            </div>
            
            <hr />
            
            <div className="info-row">
              <strong>Exam:</strong> {ticket.exam.examName}
            </div>
            <div className="info-row">
              <strong>Subject:</strong> {ticket.exam.subject}
            </div>
            <div className="info-row">
              <strong>Date:</strong> {new Date(ticket.exam.date).toLocaleDateString()}
            </div>
            <div className="info-row">
              <strong>Time:</strong> {ticket.exam.duration} minutes
            </div>
            <div className="info-row">
              <strong>Exam Set:</strong> <Badge bg="primary">{ticket.examSet}</Badge>
            </div>
            
            <hr />
            
            <div className="info-row">
              <strong>Seat Number:</strong> <Badge bg="success">{ticket.seatNumber}</Badge>
            </div>
            <div className="info-row">
              <strong>Room Number:</strong> <Badge bg="warning" text="dark">{ticket.roomNumber}</Badge>
            </div>
          </Col>
          
          <Col md={4} className="text-center">
            <div className="qr-code mb-3">
              <QRCodeSVG 
                value={JSON.stringify({
                  studentId: ticket.student.studentId,
                  examId: ticket.exam._id,
                  setName: ticket.examSet,
                  timestamp: ticket.createdAt,
                  ticketId: ticket._id
                })}
                size={150}
                level="H"
              />
              <div className="mt-2">
                <small className="text-muted">Scan to verify authenticity</small>
              </div>
            </div>
            <div className="text-muted small">
              Generated on: {new Date(ticket.createdAt).toLocaleDateString()}
            </div>
          </Col>
        </Row>
        
        <div className="instructions">
          <h6>Important Instructions:</h6>
          <ul className="mb-0">
            <li>Bring this hall ticket and college ID card to the exam center</li>
            <li>Report 30 minutes before the scheduled exam time</li>
            <li>Mobile phones and electronic devices are strictly prohibited</li>
            <li>Carry your own writing instruments (pen, pencil, etc.)</li>
            <li>Follow all COVID-19 safety protocols if applicable</li>
            <li>Any malpractice will lead to strict disciplinary action</li>
          </ul>
        </div>
        
        <div className="text-center mt-4">
          <div className="border-top pt-3">
            <small className="text-muted">
              This is an auto-generated hall ticket. No signature required.
            </small>
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  if (loading && hallTickets.length === 0) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading hall tickets...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold">Hall Ticket Management</h1>
          <p className="text-muted">Generate and manage exam hall tickets with QR codes</p>
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      {/* Generate New Ticket Section */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <i className="fas fa-plus-circle me-2"></i>
            Generate New Hall Ticket
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Select Student</Form.Label>
                <Form.Select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Choose student...</option>
                  {students.map(student => (
                    <option key={student._id} value={student.studentId}>
                      {student.name} ({student.studentId}) - {student.course}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Select Exam</Form.Label>
                <Form.Select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Choose exam...</option>
                  {exams.map(exam => (
                    <option key={exam._id} value={exam._id}>
                      {exam.examName} - {exam.subject} ({new Date(exam.date).toLocaleDateString()})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          
          <Button 
            variant="primary" 
            onClick={handleGenerateTicket}
            disabled={!selectedStudent || !selectedExam || loading}
            className="fw-bold"
          >
            {loading ? (
              <>
                <span className="loading-spinner me-2"></span>
                Generating...
              </>
            ) : (
              <>
                <i className="fas fa-ticket-alt me-2"></i>
                Generate Hall Ticket
              </>
            )}
          </Button>
        </Card.Body>
      </Card>

      {/* Generated Hall Tickets List */}
      <Card className="shadow-sm">
        <Card.Header className="bg-white">
          <h5 className="mb-0">
            <i className="fas fa-list me-2"></i>
            Generated Hall Tickets ({hallTickets.length})
          </h5>
        </Card.Header>
        <Card.Body className="p-0">
          {hallTickets.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-ticket-alt fa-4x text-muted mb-3"></i>
              <h5 className="text-muted">No Hall Tickets Generated</h5>
              <p className="text-muted">Generate your first hall ticket using the form above</p>
            </div>
          ) : (
            <Table responsive hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Student</th>
                  <th>Exam</th>
                  <th>Set</th>
                  <th>Seat/Room</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hallTickets.map(ticket => (
                  <tr key={ticket._id}>
                    <td>
                      <div className="fw-bold">{ticket.student?.name}</div>
                      <small className="text-muted">{ticket.student?.studentId}</small>
                    </td>
                    <td>
                      <div className="fw-bold">{ticket.exam?.examName}</div>
                      <small className="text-muted">{ticket.exam?.subject}</small>
                    </td>
                    <td>
                      <Badge bg="primary">{ticket.examSet}</Badge>
                    </td>
                    <td>
                      <div>
                        <Badge bg="success" className="me-1">{ticket.seatNumber}</Badge>
                        <Badge bg="warning" text="dark">{ticket.roomNumber}</Badge>
                      </div>
                    </td>
                    <td>
                      {new Date(ticket.exam?.date).toLocaleDateString()}
                    </td>
                    <td>
                      <Badge bg={ticket.isUsed ? 'success' : 'warning'}>
                        {ticket.isUsed ? (
                          <>
                            <i className="fas fa-check me-1"></i>
                            Used
                          </>
                        ) : (
                          <>
                            <i className="fas fa-clock me-1"></i>
                            Active
                          </>
                        )}
                      </Badge>
                      {ticket.isUsed && (
                        <div className="small text-muted">
                          {new Date(ticket.verifiedAt).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => {
                          setCurrentTicket(ticket);
                          setShowQRModal(true);
                        }}
                        title="View Hall Ticket"
                      >
                        <i className="fas fa-eye"></i>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Hall Ticket Preview Modal */}
      <Modal show={showQRModal} onHide={() => setShowQRModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-ticket-alt me-2"></i>
            Hall Ticket
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentTicket && <HallTicketTemplate ticket={currentTicket} />}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowQRModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handlePrint}>
            <i className="fas fa-print me-2"></i>
            Print
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default HallTicketGenerator;