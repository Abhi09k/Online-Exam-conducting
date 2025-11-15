import React, { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import jsQR from 'jsqr';
import { Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { hallTicketAPI } from '../services/api';

// ✅ Set PDF worker correctly for pdfjs-dist v5
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Function to extract QR code from PDF
const extractQrFromPdf = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvasContext: context, viewport }).promise;
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

    const code = jsQR(imageData.data, canvas.width, canvas.height);
    if (code) return code.data; // Return first QR found
  }

  throw new Error('No QR code found in PDF');
};

const HallTicketVerifier = () => {
  const [qrData, setQrData] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const fileInputRef = useRef(null);

  // Verify QR manually
  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setVerificationResult(null);

    try {
      const response = await hallTicketAPI.verify(qrData);
      setVerificationResult(response.data.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Verification failed. Check QR code.');
    } finally {
      setLoading(false);
    }
  };

  // Handle file upload for PDF or image
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setVerificationResult(null);

    try {
      let qr = '';

      if (file.type === 'application/pdf') {
        qr = await extractQrFromPdf(file);
      } else if (file.type.startsWith('image/')) {
        alert('QR code image scanning not implemented yet.');
        setLoading(false);
        return;
      } else {
        throw new Error('Unsupported file type');
      }

      setQrData(qr);
      const response = await hallTicketAPI.verify(qr);
      setVerificationResult(response.data.data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to extract QR from file');
    } finally {
      setLoading(false);
    }
  };

  const handleScanClick = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      alert('Camera-based QR scanning not implemented yet.');
    }, 2000);
  };

  const handleManualEntry = () => {
    alert('Manual entry feature not implemented yet.');
  };

  const resetForm = () => {
    setQrData('');
    setVerificationResult(null);
    setError('');
  };

  return (
    <div>
      <div className="text-center mb-4">
        <h1 className="fw-bold">Hall Ticket Verification</h1>
        <p className="text-muted">Verify hall tickets using QR codes or manual entry</p>
      </div>

      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white text-center">
              <h5 className="mb-0">
                <i className="fas fa-qrcode me-2"></i>
                Verify Hall Ticket
              </h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleVerify}>
                <Form.Group className="mb-3">
                  <Form.Label>QR Code Data</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={qrData}
                    onChange={(e) => setQrData(e.target.value)}
                    placeholder="Paste QR data here or use the scanning options below..."
                    required
                    disabled={loading}
                  />
                </Form.Group>

                {/* Scanning Options */}
                <div className="mb-3 d-flex gap-2">
                  <Button variant="outline-primary" onClick={handleScanClick} disabled={scanning}>
                    {scanning ? 'Scanning...' : <><i className="fas fa-camera me-1"></i> Use Camera</>}
                  </Button>
                  <Button variant="outline-secondary" onClick={() => fileInputRef.current?.click()}>
                    <i className="fas fa-upload me-1"></i> Upload File
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }}
                  />
                  <Button variant="outline-secondary" onClick={handleManualEntry}>
                    <i className="fas fa-keyboard me-1"></i> Manual Entry
                  </Button>
                </div>

                <Button type="submit" variant="primary" disabled={loading || !qrData}>
                  {loading ? 'Verifying...' : 'Verify Ticket'}
                </Button>
              </Form>

              {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

              {verificationResult && (
                <Alert variant="success" className="mt-3">
                  <h5>Hall Ticket Verified Successfully!</h5>
                  <div><strong>Student:</strong> {verificationResult.student.name}</div>
                  <div><strong>Exam:</strong> {verificationResult.exam.examName}</div>
                  <Button variant="success" size="sm" onClick={resetForm} className="mt-2">
                    Verify Another Ticket
                  </Button>
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HallTicketVerifier;
