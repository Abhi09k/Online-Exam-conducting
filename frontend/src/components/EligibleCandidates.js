import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Row, 
  Col, 
  Badge,
  Alert,
  Spinner 
} from 'react-bootstrap';
import { examAPI } from '../services/api'; // Removed studentAPI import

const EligibleCandidates = () => {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [eligibleCandidates, setEligibleCandidates] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    studentId: '',
    eligibilityReason: 'Regular Student'
  });

  // ... rest of the component remains the same ...

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await examAPI.getAll();
      setExams(response.data.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  const fetchEligibleCandidates = async (examId) => {
    if (!examId) return;
    
    setLoading(true);
    try {
      // This endpoint needs to be created in the backend
      const response = await examAPI.getEligibleCandidates(examId);
      setEligibleCandidates(response.data.data || []);
    } catch (error) {
      console.error('Error fetching eligible candidates:', error);
      setError('Failed to load eligible candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // This endpoint needs to be created in the backend
      await examAPI.addEligibleCandidate(selectedExam, formData);
      setShowAddModal(false);
      setFormData({ studentId: '', eligibilityReason: 'Regular Student' });
      fetchEligibleCandidates(selectedExam);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add candidate');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCandidate = async (candidateId) => {
    if (window.confirm('Are you sure you want to remove this candidate?')) {
      try {
        // This endpoint needs to be created in the backend
        await examAPI.removeEligibleCandidate(candidateId);
        fetchEligibleCandidates(selectedExam);
      } catch (error) {
        setError('Failed to remove candidate');
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold">Eligible Candidates</h1>
          <p className="text-muted">Manage students eligible for exams</p>
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      <Card className="shadow-sm mb-4">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <i className="fas fa-filter me-2"></i>
            Select Exam
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Choose Exam</Form.Label>
                <Form.Select
                  value={selectedExam}
                  onChange={(e) => {
                    setSelectedExam(e.target.value);
                    fetchEligibleCandidates(e.target.value);
                  }}
                >
                  <option value="">Select an exam...</option>
                  {exams.map(exam => (
                    <option key={exam._id} value={exam._id}>
                      {exam.examName} - {exam.subject} ({new Date(exam.date).toLocaleDateString()})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex align-items-end">
              <Button 
                variant="success" 
                onClick={() => setShowAddModal(true)}
                disabled={!selectedExam}
              >
                <i className="fas fa-plus me-2"></i>
                Add Candidate
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {selectedExam && (
        <Card className="shadow-sm">
          <Card.Header className="bg-white d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              Eligible Candidates ({eligibleCandidates.length})
            </h5>
            <Badge bg="primary">
              Exam: {exams.find(e => e._id === selectedExam)?.examName}
            </Badge>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <div className="text-center py-4">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading candidates...</p>
              </div>
            ) : eligibleCandidates.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-users fa-3x text-muted mb-3"></i>
                <h5 className="text-muted">No Eligible Candidates</h5>
                <p className="text-muted">Add candidates using the button above</p>
              </div>
            ) : (
              <Table responsive hover>
                <thead className="bg-light">
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Semester</th>
                    <th>Eligibility Reason</th>
                    <th>Added On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibleCandidates.map(candidate => (
                    <tr key={candidate._id}>
                      <td>
                        <strong>{candidate.student?.studentId}</strong>
                      </td>
                      <td>{candidate.student?.name}</td>
                      <td>{candidate.student?.course}</td>
                      <td>{candidate.student?.semester}</td>
                      <td>
                        <Badge bg="info">{candidate.eligibilityReason}</Badge>
                      </td>
                      <td>
                        {new Date(candidate.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleRemoveCandidate(candidate._id)}
                        >
                          <i className="fas fa-times"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Add Candidate Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Eligible Candidate</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddCandidate}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Student ID *</Form.Label>
              <Form.Control
                type="text"
                value={formData.studentId}
                onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                placeholder="Enter student ID"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Eligibility Reason</Form.Label>
              <Form.Select
                value={formData.eligibilityReason}
                onChange={(e) => setFormData({...formData, eligibilityReason: e.target.value})}
              >
                <option value="Regular Student">Regular Student</option>
                <option value="Repeat Student">Repeat Student</option>
                <option value="Special Permission">Special Permission</option>
                <option value="Backlog Clearance">Backlog Clearance</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Add Candidate'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default EligibleCandidates;