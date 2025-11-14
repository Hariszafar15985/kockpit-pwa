import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Nav, Modal, Form } from 'react-bootstrap';
import './App.css';
import InstallButton from './components/install_button/InstallButton';

const NUM_PAGES = 4;
const BUTTONS_PER_PAGE = 12;

function App() {
  const [currentPage, setCurrentPage] = useState(0);

  // Button state includes text, font size, colors, active state
  const [buttonState, setButtonState] = useState(() => {
    const saved = localStorage.getItem('buttonState');
    return saved
      ? JSON.parse(saved)
      : Array(NUM_PAGES)
        .fill(null)
        .map(() =>
          Array(BUTTONS_PER_PAGE)
            .fill(null)
            .map(() => ({
              text: 'Button',
              fontSize: 18,
              textColor: '#ffffff',
              bgColor: '#ff0000',
              active: false,
            }))
        );
  });

  const [showModal, setShowModal] = useState(false);
  const [editingButton, setEditingButton] = useState({ page: 0, index: 0 });

  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(18);
  const [textColor, setTextColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#ff0000');

  // JSON upload modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedJSON, setUploadedJSON] = useState(null);

  // Save to localStorage whenever buttonState changes
  useEffect(() => {
    localStorage.setItem('buttonState', JSON.stringify(buttonState));
  }, [buttonState]);

  // Handle button click (activate)
  const handleButtonClick = (pageIndex, buttonIndex) => {
    const newState = [...buttonState];
    newState[pageIndex][buttonIndex].active = !newState[pageIndex][buttonIndex].active; // turn green
    newState[pageIndex][buttonIndex].bgColor = newState[pageIndex][buttonIndex].bgColor === 'green' ? 'red' : 'green';
    setButtonState(newState);
  };

  // Reset all buttons
  const resetApp = () => {
    const resetState = Array(NUM_PAGES)
      .fill(null)
      .map(() =>
        Array(BUTTONS_PER_PAGE)
          .fill(null)
          .map(() => ({
            text: 'Button',
            fontSize: 18,
            textColor: '#ffffff',
            bgColor: '#ff0000',
            active: false,
          }))
      );
    setButtonState(resetState);
  };

  // Open edit modal
  const openEditModal = (page, index) => {
    setEditingButton({ page, index });
    const btn = buttonState[page][index];
    console.log("Editing button:", btn);
    setText(btn.text);
    setFontSize(btn.fontSize);
    setTextColor(btn.textColor);
    setBgColor(btn.bgColor);
    setShowModal(true);
  };

  // Save button customization
  const saveButtonSettings = () => {
    const newState = [...buttonState];
    const { page, index } = editingButton;
    newState[page][index] = {
      ...newState[page][index],
      text,
      fontSize,
      textColor,
      bgColor: newState[page][index].active ? 'green' : bgColor, // keep green if activated
    };
    setButtonState(newState);
    setShowModal(false);
  };

  // ✅ JSON Upload Handler
  const handleJSONUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        setUploadedJSON(parsed);
        setShowUploadModal(true);
      } catch (err) {
        alert("Invalid JSON file.");
      }
    };

    reader.readAsText(file);
  };

  // ✅ Replace ALL pages with uploaded JSON
  const replaceAllPages = () => {
    setButtonState(uploadedJSON);
    setShowUploadModal(false);
  };

  // ✅ Replace ONLY current page
  const replaceCurrentPage = () => {
    const newState = [...buttonState];
    newState[currentPage] = uploadedJSON[currentPage];
    setButtonState(newState);
    setShowUploadModal(false);
  };

  // ✅ Download current buttonState as JSON file
  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(buttonState, null, 2));
    const a = document.createElement("a");
    a.href = dataStr;
    a.download = "buttonState.json";
    a.click();
  };

  return (
    <Container fluid className="p-2" style={{ height: '100vh' }}>
      <InstallButton />
      {/* Page Navigation */}
      <Nav className="mb-2 justify-content-center flex-wrap">
        {Array(NUM_PAGES)
          .fill(0)
          .map((_, idx) => (
            <Button
              key={idx}
              variant={currentPage === idx ? 'primary' : 'secondary'}
              className="mx-1 mb-1"
              onClick={() => setCurrentPage(idx)}
            >
              Page {idx + 1}
            </Button>
          ))}

        <Button variant="warning" className="mx-1 mb-1" onClick={downloadJSON}>
          Download JSON
        </Button>

        <Button variant="info" className="mx-1 mb-1">
          <label style={{ cursor: "pointer", margin: 0 }}>
            Upload JSON
            <input type="file" accept=".json" onChange={handleJSONUpload} hidden />
          </label>
        </Button>

        <Button variant="danger" className="mx-1 mb-1" onClick={resetApp}>
          Reset
        </Button>
      </Nav>

      {/* Header */}
      <Row className="justify-content-center">
        <Col xs={12} className="text-center my-2">
          <div className="header-bar">
            <span className="header-tag">KOCKPIT</span>
            <span className="header-title">- SWITCH SETTING FOR TAKEOFF -</span>
          </div>
        </Col>

        {buttonState[currentPage].map((btn, idx) => (
          <Col key={idx} xs={12} md={6} className="mb-2">
            <div className="check-row">

              {/* LEFT LABEL */}
              <div
                className="check-label"
                onContextMenu={(e) => {
                  e.preventDefault();
                  openEditModal(currentPage, idx);
                }}
                style={{
                  fontSize: `${btn.fontSize}px`,
                  color: btn.textColor,
                  backgroundColor: btn.bgColor,
                }}
              >
                {btn.text}
              </div>

              {/* RIGHT VALUE */}
              <div
                className="check-value"
                onClick={() => handleButtonClick(currentPage, idx)}
              >
                {btn.active ? "ON" : "UP"}
              </div>

            </div>
          </Col>
        ))}
      </Row>

      {/* Edit Button Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Button</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Text</Form.Label>
              <Form.Control type="text" value={text} onChange={(e) => setText(e.target.value)} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Font Size</Form.Label>
              <Form.Control type="number" min="10" max="50" value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Text Color</Form.Label>
              <Form.Control type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Background Color</Form.Label>
              <Form.Control type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} disabled={buttonState[editingButton.page][editingButton.index].active} />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveButtonSettings}>Save</Button>
        </Modal.Footer>
      </Modal>

      {/* Upload JSON Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Apply Uploaded JSON</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Choose how you want to apply the uploaded button state.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUploadModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={replaceCurrentPage}>Replace Current Page</Button>
          <Button variant="success" onClick={replaceAllPages}>Replace All Pages</Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
}

export default App;
