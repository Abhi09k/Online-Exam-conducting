import React, { useState, useEffect, useCallback } from 'react';
import { 
  Card, 
  Button, 
  Alert, 
  Row, 
  Col, 
  Badge,
  Modal,
  ProgressBar 
} from 'react-bootstrap';
import { QRCodeSVG } from 'qrcode.react';
import { onlineExamAPI, examAPI } from '../services/api';
import { useStudent } from '../context/StudentContext';

const OnlineExam = () => {
  const { student } = useStudent();
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [examAttempt, setExamAttempt] = useState(null);
  const [examSet, setExamSet] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [examStarted, setExamStarted] = useState(false);

  useEffect(() => {
    fetchUpcomingExams();
  }, []);

  // Define submitAnswer with useCallback to make it stable
  const submitAnswer = useCallback(async (questionIndex, selectedAnswer) => {
    if (!examAttempt) return;
    
    try {
      await onlineExamAPI.submitAnswer(
        examAttempt._id, 
        questionIndex, 
        selectedAnswer
      );
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  }, [examAttempt]);

  // Wrap handleAutoSubmit in useCallback with proper dependencies
  const handleAutoSubmit = useCallback(async () => {
    try {
      // Submit all remaining answers
      if (examSet && examAttempt) {
        for (let i = currentQuestion; i < examSet.questions.length; i++) {
          if (answers[i]) {
            await submitAnswer(i, answers[i]);
          }
        }
        await onlineExamAPI.submitExam(examAttempt._id);
        setExamAttempt(null);
        setExamSet(null);
        setSelectedExam(null);
        setExamStarted(false);
        setShowQRModal(false);
        setCurrentQuestion(0);
        setAnswers({});
        alert('Time is up! Your exam has been automatically submitted.');
      }
    } catch (error) {
      console.error('Error auto-submitting exam:', error);
      setError('Failed to auto-submit exam');
    }
  }, [examAttempt, examSet, currentQuestion, answers, submitAnswer]);

  useEffect(() => {
    let timer;
    if (timeLeft > 0 && examStarted) {
      timer = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && examAttempt && examStarted) {
      handleAutoSubmit();
    }
    return () => clearInterval(timer);
  }, [timeLeft, examAttempt, examStarted, handleAutoSubmit]);

  const fetchUpcomingExams = async () => {
    try {
      const response = await examAPI.getAll();
      const currentDate = new Date();
      const upcoming = response.data.data.filter(exam => new Date(exam.date) > currentDate);
      setUpcomingExams(upcoming || []);
    } catch (error) {
      console.error('Error fetching upcoming exams:', error);
      setError('Failed to load upcoming exams');
    }
  };

  const startExam = async (exam) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await onlineExamAPI.start(exam._id);
      const { examAttempt: attempt, examSet: set, duration } = response.data.data;
      
      setExamAttempt(attempt);
      setExamSet(set);
      setSelectedExam(exam);
      setTimeLeft(duration * 60); // Convert to seconds
      setShowQRModal(true);
      setLoading(false);
    } catch (error) {
      console.error('Error starting exam:', error);
      setError(error.response?.data?.message || 'Failed to start exam. Please check your eligibility.');
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, selectedAnswer) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: selectedAnswer
    }));
  };

  const handleNextQuestion = () => {
    if (answers[currentQuestion]) {
      submitAnswer(currentQuestion, answers[currentQuestion]);
    }
    setCurrentQuestion(prev => prev + 1);
  };

  const handlePreviousQuestion = () => {
    setCurrentQuestion(prev => prev - 1);
  };

  const handleSubmitExam = async () => {
    try {
      // Submit all remaining answers
      for (let i = currentQuestion; i < examSet.questions.length; i++) {
        if (answers[i]) {
          await submitAnswer(i, answers[i]);
        }
      }

      await onlineExamAPI.submitExam(examAttempt._id);
      setExamAttempt(null);
      setExamSet(null);
      setSelectedExam(null);
      setExamStarted(false);
      setShowQRModal(false);
      setCurrentQuestion(0);
      setAnswers({});
      
      alert('Exam submitted successfully!');
    } catch (error) {
      setError('Failed to submit exam');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const beginExam = () => {
    setShowQRModal(false);
    setExamStarted(true);
  };

  const calculateProgress = () => {
    if (!examSet) return 0;
    const answered = Object.keys(answers).length;
    return (answered / examSet.questions.length) * 100;
  };

  // If exam is in progress, show exam interface
  if (examStarted && examSet && examAttempt) {
    const question = examSet.questions[currentQuestion];
    const totalQuestions = examSet.questions.length;
    const isLastQuestion = currentQuestion === totalQuestions - 1;

    return (
      <div className="online-exam-container fade-in-up">
        {/* Exam Header */}
        <Card className="mb-4 shadow-sm border-primary">
          <Card.Body className="p-3">
            <Row className="align-items-center">
              <Col md={6}>
                <h4 className="mb-1 text-primary fw-bold">{selectedExam.examName}</h4>
                <p className="text-muted mb-0">
                  <i className="fas fa-book me-1"></i>
                  {selectedExam.subject} | Set: {examAttempt.examSet}
                </p>
              </Col>
              <Col md={6} className="text-end">
                <div className="d-flex align-items-center justify-content-end gap-3">
                  <div className="text-center">
                    <div className={`fs-4 fw-bold ${timeLeft < 300 ? 'text-danger' : 'text-success'}`}>
                      <i className="fas fa-clock me-2"></i>
                      {formatTime(timeLeft)}
                    </div>
                    <small className="text-muted">Time Remaining</small>
                  </div>
                  <div className="vr"></div>
                  <div className="text-center">
                    <div className="fs-4 fw-bold text-primary">
                      {currentQuestion + 1}/{totalQuestions}
                    </div>
                    <small className="text-muted">Questions</small>
                  </div>
                </div>
              </Col>
            </Row>
            
            {/* Progress Bar */}
            <div className="mt-3">
              <ProgressBar 
                now={calculateProgress()} 
                variant={calculateProgress() > 80 ? 'success' : calculateProgress() > 50 ? 'warning' : 'primary'}
                className="mb-2"
                style={{ height: '8px' }}
              />
              <small className="text-muted">
                Progress: {Object.keys(answers).length} of {totalQuestions} questions answered
              </small>
            </div>
          </Card.Body>
        </Card>

        {/* Question Card */}
        <Card className="shadow-sm mb-4">
          <Card.Header className="bg-gradient-primary text-white d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-question-circle me-2"></i>
              Question {currentQuestion + 1}
            </h5>
            <Badge bg="light" text="dark" className="fs-6">
              {question.marks} mark{question.marks > 1 ? 's' : ''}
            </Badge>
          </Card.Header>
          <Card.Body className="p-4">
            <div className="question-content mb-4">
              <h6 className="fw-bold text-dark mb-3">{question.questionText}</h6>
              
              <div className="options-container">
                {question.options.map((option, index) => (
                  <div key={index} className="mb-3">
                    <div 
                      className={`option-item p-3 rounded-3 border cursor-pointer ${
                        answers[currentQuestion] === String.fromCharCode(65 + index)
                          ? 'border-primary bg-primary text-white'
                          : 'border-light bg-light'
                      }`}
                      onClick={() => handleAnswerSelect(currentQuestion, String.fromCharCode(65 + index))}
                      style={{ transition: 'all 0.3s ease' }}
                    >
                      <div className="d-flex align-items-center">
                        <div className={`option-letter me-3 fw-bold ${
                          answers[currentQuestion] === String.fromCharCode(65 + index)
                            ? 'text-white'
                            : 'text-primary'
                        }`}>
                          {String.fromCharCode(65 + index)}.
                        </div>
                        <div className="option-text">{option}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Navigation Buttons */}
        <Card className="shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center">
              <Button
                variant="outline-primary"
                onClick={handlePreviousQuestion}
                disabled={currentQuestion === 0}
                className="px-4"
              >
                <i className="fas fa-arrow-left me-2"></i>
                Previous
              </Button>

              <div className="d-flex gap-2">
                {!isLastQuestion && (
                  <Button
                    variant="outline-secondary"
                    onClick={() => {
                      if (answers[currentQuestion]) {
                        submitAnswer(currentQuestion, answers[currentQuestion]);
                      }
                      setCurrentQuestion(currentQuestion + 1);
                    }}
                    disabled={!answers[currentQuestion]}
                  >
                    Skip
                  </Button>
                )}
                
                {isLastQuestion ? (
                  <Button
                    variant="success"
                    onClick={handleSubmitExam}
                    className="px-4"
                  >
                    <i className="fas fa-check me-2"></i>
                    Submit Exam
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={handleNextQuestion}
                    disabled={!answers[currentQuestion]}
                    className="px-4"
                  >
                    Next Question
                    <i className="fas fa-arrow-right ms-2"></i>
                  </Button>
                )}
              </div>
            </div>

            {/* Question Progress Dots */}
            <div className="mt-4">
              <div className="d-flex justify-content-center flex-wrap gap-2">
                {examSet.questions.map((_, index) => (
                  <div
                    key={index}
                    className={`question-dot rounded-circle cursor-pointer ${
                      answers[index] 
                        ? 'bg-success' 
                        : index === currentQuestion 
                        ? 'bg-primary' 
                        : 'bg-secondary'
                    } ${index === currentQuestion ? 'p-2' : 'p-1'}`}
                    onClick={() => setCurrentQuestion(index)}
                    style={{
                      width: index === currentQuestion ? '20px' : '15px',
                      height: index === currentQuestion ? '20px' : '15px',
                      transition: 'all 0.3s ease'
                    }}
                    title={`Question ${index + 1}${answers[index] ? ' (Answered)' : ''}`}
                  />
                ))}
              </div>
              <div className="text-center mt-2">
                <small className="text-muted">
                  Click on dots to navigate between questions
                </small>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Quick Stats */}
        <Card className="mt-4 shadow-sm">
          <Card.Body className="p-3">
            <Row className="text-center">
              <Col>
                <div className="text-success">
                  <i className="fas fa-check-circle fa-2x mb-2"></i>
                  <div className="fw-bold fs-5">{Object.keys(answers).length}</div>
                  <small>Answered</small>
                </div>
              </Col>
              <Col>
                <div className="text-secondary">
                  <i className="fas fa-circle fa-2x mb-2"></i>
                  <div className="fw-bold fs-5">{totalQuestions - Object.keys(answers).length}</div>
                  <small>Remaining</small>
                </div>
              </Col>
              <Col>
                <div className="text-warning">
                  <i className="fas fa-flag fa-2x mb-2"></i>
                  <div className="fw-bold fs-5">{totalQuestions}</div>
                  <small>Total</small>
                </div>
              </Col>
              <Col>
                <div className="text-info">
                  <i className="fas fa-star fa-2x mb-2"></i>
                  <div className="fw-bold fs-5">{examSet.totalMarks}</div>
                  <small>Total Marks</small>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>
    );
  }

  // Main exam listing page
  return (
    <div className="fade-in-up">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold text-gradient">Online Exams</h1>
          <p className="text-muted">Take your exams online with different question sets</p>
        </div>
        <Badge bg="primary" className="fs-6">
          <i className="fas fa-laptop-code me-2"></i>
          {upcomingExams.length} Exams Available
        </Badge>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

      <Row>
        {upcomingExams.map(exam => (
          <Col key={exam._id} md={6} lg={4} className="mb-4">
            <Card className="h-100 shadow-sm exam-card hover-lift">
              <Card.Header className="bg-gradient-primary text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">{exam.examName}</h5>
                  <Badge bg="light" text="dark">
                    {exam.sets.length} Sets
                  </Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="exam-info">
                  <div className="d-flex align-items-center mb-3">
                    <i className="fas fa-book text-primary me-3 fs-5"></i>
                    <div>
                      <strong>Subject:</strong> {exam.subject}
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-3">
                    <i className="fas fa-calendar text-success me-3 fs-5"></i>
                    <div>
                      <strong>Date:</strong> {new Date(exam.date).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-3">
                    <i className="fas fa-clock text-warning me-3 fs-5"></i>
                    <div>
                      <strong>Duration:</strong> {exam.duration} minutes
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-3">
                    <i className="fas fa-star text-info me-3 fs-5"></i>
                    <div>
                      <strong>Total Marks:</strong> {exam.sets[0]?.totalMarks || 0}
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center">
                    <i className="fas fa-graduation-cap text-secondary me-3 fs-5"></i>
                    <div>
                      <strong>Semester:</strong> {exam.semester}
                    </div>
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="bg-transparent border-0">
                <Button
                  variant="primary"
                  className="w-100 py-2 fw-bold"
                  onClick={() => startExam(exam)}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner me-2"></span>
                      Starting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-play-circle me-2"></i>
                      Start Exam
                    </>
                  )}
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>

      {upcomingExams.length === 0 && (
        <Card className="text-center py-5 shadow-sm">
          <Card.Body>
            <i className="fas fa-calendar-times fa-4x text-muted mb-3"></i>
            <h4 className="text-muted">No Upcoming Exams</h4>
            <p className="text-muted mb-4">There are no exams scheduled at the moment.</p>
            <Button variant="outline-primary" onClick={fetchUpcomingExams}>
              <i className="fas fa-redo me-2"></i>
              Refresh
            </Button>
          </Card.Body>
        </Card>
      )}

      {/* QR Code Modal */}
      <Modal show={showQRModal} onHide={() => setShowQRModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-gradient-primary text-white">
          <Modal.Title>
            <i className="fas fa-qrcode me-2"></i>
            Exam Access QR Code
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-4">
          <Card className="mb-4 border-0 shadow-sm">
            <Card.Body>
              <h5 className="text-primary mb-3">Your Exam Access Code</h5>
              <p className="text-muted mb-4">
                Scan this QR code to verify your identity during the exam
              </p>
              
              <div className="border rounded-3 p-4 d-inline-block bg-white shadow">
                <QRCodeSVG 
                  value={JSON.stringify({
                    studentId: student?.studentId,
                    examId: selectedExam?._id,
                    attemptId: examAttempt?._id,
                    timestamp: new Date().toISOString(),
                    type: 'exam_access'
                  })}
                  size={200}
                  level="H"
                  includeMargin
                />
              </div>

              <div className="mt-4">
                <Row className="g-3">
                  <Col md={6}>
                    <Badge bg="info" className="fs-6 p-2 w-100">
                      <i className="fas fa-layer-group me-2"></i>
                      Set: {examAttempt?.examSet}
                    </Badge>
                  </Col>
                  <Col md={6}>
                    <Badge bg="warning" text="dark" className="fs-6 p-2 w-100">
                      <i className="fas fa-clock me-2"></i>
                      Time: {formatTime(timeLeft)}
                    </Badge>
                  </Col>
                </Row>
              </div>
            </Card.Body>
          </Card>

          <Alert variant="info" className="text-start">
            <h6 className="mb-3">
              <i className="fas fa-info-circle me-2"></i>
              Important Instructions:
            </h6>
            <ul className="mb-0">
              <li>Keep this QR code accessible during the exam for verification</li>
              <li>Do not refresh or close the browser during the exam</li>
              <li>Your answers are saved automatically as you progress</li>
              <li>The exam will auto-submit when time runs out</li>
              <li>Ensure stable internet connection throughout the exam</li>
            </ul>
          </Alert>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="outline-secondary" onClick={() => setShowQRModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={beginExam} className="px-4">
            <i className="fas fa-play me-2"></i>
            Begin Exam
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OnlineExam;