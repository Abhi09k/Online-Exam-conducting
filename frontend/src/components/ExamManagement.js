import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Row, 
  Col, 
  Card, 
  Badge, 
  Alert,
  Spinner 
} from 'react-bootstrap';
import { examAPI } from '../services/api';

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    examName: '',
    course: '',
    semester: '',
    subject: '',
    date: '',
    duration: 60,
    sets: [{ setName: 'Set A', questions: [], totalMarks: 0 }]
  });

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getAll();
      setExams(response.data.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
      setError('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = (exam = null) => {
    if (exam) {
      setEditingExam(exam);
      setFormData({
        ...exam,
        date: exam.date.split('T')[0]
      });
    } else {
      setEditingExam(null);
      setFormData({
        examName: '',
        course: '',
        semester: '',
        subject: '',
        date: '',
        duration: 60,
        sets: [{ setName: 'Set A', questions: [], totalMarks: 0 }]
      });
    }
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingExam(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingExam) {
        await examAPI.update(editingExam._id, formData);
      } else {
        await examAPI.create(formData);
      }
      fetchExams();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving exam:', error);
      setError(error.response?.data?.message || 'Failed to save exam');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSet = () => {
    const setNumber = formData.sets.length + 1;
    const newSetName = `Set ${String.fromCharCode(64 + setNumber)}`;
    setFormData({
      ...formData,
      sets: [
        ...formData.sets,
        { setName: newSetName, questions: [], totalMarks: 0 }
      ]
    });
  };

  const handleRemoveSet = (setIndex) => {
    if (formData.sets.length <= 1) {
      setError('At least one exam set is required');
      return;
    }
    const updatedSets = formData.sets.filter((_, index) => index !== setIndex);
    setFormData({ ...formData, sets: updatedSets });
  };

  const handleAddQuestion = (setIndex) => {
    const updatedSets = [...formData.sets];
    updatedSets[setIndex].questions.push({
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      marks: 1
    });
    setFormData({ ...formData, sets: updatedSets });
  };

  const handleRemoveQuestion = (setIndex, questionIndex) => {
    const updatedSets = [...formData.sets];
    updatedSets[setIndex].questions.splice(questionIndex, 1);
    setFormData({ ...formData, sets: updatedSets });
  };

  const handleQuestionChange = (setIndex, questionIndex, field, value) => {
    const updatedSets = [...formData.sets];
    updatedSets[setIndex].questions[questionIndex][field] = value;
    
    // Calculate total marks for the set
    const totalMarks = updatedSets[setIndex].questions.reduce(
      (sum, question) => sum + (parseInt(question.marks) || 0), 0
    );
    updatedSets[setIndex].totalMarks = totalMarks;
    
    setFormData({ ...formData, sets: updatedSets });
  };

  const handleOptionChange = (setIndex, questionIndex, optionIndex, value) => {
    const updatedSets = [...formData.sets];
    updatedSets[setIndex].questions[questionIndex].options[optionIndex] = value;
    setFormData({ ...formData, sets: updatedSets });
  };

  const handleDeleteExam = async (id) => {
    if (window.confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
      try {
        await examAPI.delete(id);
        fetchExams();
      } catch (error) {
        console.error('Error deleting exam:', error);
        setError('Failed to delete exam');
      }
    }
  };

  if (loading && exams.length === 0) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading exams...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold">Exam Management</h1>
          <p className="text-muted">Create and manage exams with multiple question sets</p>
        </div>
        <Button 
          variant="primary" 
          onClick={() => handleShowModal()}
          className="fw-bold"
        >
          <i className="fas fa-plus me-2"></i>
          Create Exam
        </Button>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      {exams.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <i className="fas fa-book fa-4x text-muted mb-3"></i>
            <h4 className="text-muted">No Exams Created Yet</h4>
            <p className="text-muted mb-4">Create your first exam to get started</p>
            <Button variant="primary" onClick={() => handleShowModal()}>
              Create First Exam
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Card className="shadow-sm">
          <Card.Header className="bg-white">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              All Exams ({exams.length})
            </h5>
          </Card.Header>
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Exam Name</th>
                  <th>Course</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Duration</th>
                  <th>Sets</th>
                  <th>Total Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map(exam => (
                  <tr key={exam._id}>
                    <td>
                      <div className="fw-bold text-primary">{exam.examName}</div>
                      <small className="text-muted">Semester: {exam.semester}</small>
                    </td>
                    <td>{exam.course}</td>
                    <td>{exam.subject}</td>
                    <td>
                      {new Date(exam.date).toLocaleDateString()}
                      <br />
                      <small className="text-muted">
                        {new Date(exam.date).toLocaleTimeString()}
                      </small>
                    </td>
                    <td>
                      <Badge bg="info">{exam.duration} mins</Badge>
                    </td>
                    <td>
                      {exam.sets.map(set => (
                        <Badge 
                          key={set.setName} 
                          bg="secondary" 
                          className="me-1 mb-1"
                        >
                          {set.setName}
                        </Badge>
                      ))}
                    </td>
                    <td>
                      <strong>
                        {exam.sets.reduce((total, set) => total + set.totalMarks, 0)}
                      </strong>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleShowModal(exam)}
                          title="Edit Exam"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteExam(exam._id)}
                          title="Delete Exam"
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Create/Edit Exam Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="xl" scrollable>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-book me-2"></i>
            {editingExam ? 'Edit Exam' : 'Create New Exam'}
          </Modal.Title>
        </Modal.Header>
        
        <Form onSubmit={handleSubmit}>
          <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Exam Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.examName}
                    onChange={(e) => setFormData({ ...formData, examName: e.target.value })}
                    placeholder="e.g., Midterm Examination"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    placeholder="e.g., B.Sc Computer Science"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Semester *</Form.Label>
                  <Form.Select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    required
                  >
                    <option value="">Select Semester</option>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="3rd Semester">3rd Semester</option>
                    <option value="4th Semester">4th Semester</option>
                    <option value="5th Semester">5th Semester</option>
                    <option value="6th Semester">6th Semester</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subject *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Data Structures"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Exam Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Duration (minutes) *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                    min="1"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Exam Sets Section */}
            <div className="border-top pt-3 mt-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>
                  <i className="fas fa-copy me-2"></i>
                  Exam Sets
                </h5>
                <Button variant="outline-primary" size="sm" onClick={handleAddSet}>
                  <i className="fas fa-plus me-1"></i>
                  Add Set
                </Button>
              </div>

              {formData.sets.map((set, setIndex) => (
                <Card key={setIndex} className="mb-3 border">
                  <Card.Header className="bg-light d-flex justify-content-between align-items-center">
                    <Form.Group className="mb-0 flex-grow-1 me-3">
                      <Form.Label>Set Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={set.setName}
                        onChange={(e) => {
                          const updatedSets = [...formData.sets];
                          updatedSets[setIndex].setName = e.target.value;
                          setFormData({ ...formData, sets: updatedSets });
                        }}
                        required
                      />
                    </Form.Group>
                    <div>
                      <Badge bg="primary" className="fs-6">
                        Total Marks: {set.totalMarks || 0}
                      </Badge>
                      {formData.sets.length > 1 && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="ms-2"
                          onClick={() => handleRemoveSet(setIndex)}
                        >
                          <i className="fas fa-times"></i>
                        </Button>
                      )}
                    </div>
                  </Card.Header>
                  
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="mb-0">Questions</h6>
                      <Button
                        variant="outline-success"
                        size="sm"
                        onClick={() => handleAddQuestion(setIndex)}
                      >
                        <i className="fas fa-plus me-1"></i>
                        Add Question
                      </Button>
                    </div>

                    {set.questions.map((question, questionIndex) => (
                      <Card key={questionIndex} className="mb-3 p-3 border">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <h6 className="mb-0">Question {questionIndex + 1}</h6>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleRemoveQuestion(setIndex, questionIndex)}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>

                        <Form.Group className="mb-3">
                          <Form.Label>Question Text *</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            value={question.questionText}
                            onChange={(e) => handleQuestionChange(
                              setIndex, 
                              questionIndex, 
                              'questionText', 
                              e.target.value
                            )}
                            placeholder="Enter the question..."
                            required
                          />
                        </Form.Group>

                        <Row className="mb-3">
                          {question.options.map((option, optionIndex) => (
                            <Col md={6} key={optionIndex} className="mb-2">
                              <Form.Group>
                                <Form.Label>
                                  Option {String.fromCharCode(65 + optionIndex)} *
                                </Form.Label>
                                <Form.Control
                                  type="text"
                                  value={option}
                                  onChange={(e) => handleOptionChange(
                                    setIndex, 
                                    questionIndex, 
                                    optionIndex, 
                                    e.target.value
                                  )}
                                  placeholder={`Enter option ${String.fromCharCode(65 + optionIndex)}`}
                                  required
                                />
                              </Form.Group>
                            </Col>
                          ))}
                        </Row>

                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Correct Answer *</Form.Label>
                              <Form.Select
                                value={question.correctAnswer}
                                onChange={(e) => handleQuestionChange(
                                  setIndex, 
                                  questionIndex, 
                                  'correctAnswer', 
                                  e.target.value
                                )}
                                required
                              >
                                <option value="">Select Correct Option</option>
                                <option value="A">Option A</option>
                                <option value="B">Option B</option>
                                <option value="C">Option C</option>
                                <option value="D">Option D</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Marks *</Form.Label>
                              <Form.Control
                                type="number"
                                value={question.marks}
                                onChange={(e) => handleQuestionChange(
                                  setIndex, 
                                  questionIndex, 
                                  'marks', 
                                  parseInt(e.target.value) || 0
                                )}
                                min="1"
                                required
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                      </Card>
                    ))}

                    {set.questions.length === 0 && (
                      <div className="text-center py-4 text-muted">
                        <i className="fas fa-question-circle fa-2x mb-2"></i>
                        <p>No questions added yet. Click "Add Question" to start.</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner me-2"></span>
                  {editingExam ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                editingExam ? 'Update Exam' : 'Create Exam'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ExamManagement;