import { useReducer, useTransition } from 'react';
import JSZip from 'jszip';
import './App.css';
import { SnowboardScene } from './components/SnowboardScene';
import { CameraHelpers } from './components/CameraHelpers';
import { ViewModeTabs } from './components/ViewModeTabs';
import { SidebarControls } from './components/SidebarControls';
import { EmailInquiryModal } from './components/EmailInquiryModal';
import type { SnowboardSpecs } from './utils/snowboardGeometry';
import { processGraphicUpload } from './utils/psdParser';
import { validateEmailAddress } from './utils/emailValidator';
import { appReducer, initialState } from './reducers/appReducer';
import { generateTextSpecs, generateTextData } from './utils/specFormatter';

// --- CONFIGURATION ---
// Inquiries are emailed through Web3Forms. Get a free access key at https://web3forms.com
// and set it as VITE_WEB3FORMS_ACCESS_KEY in a .env.local file (git-ignored) or in your
// host's environment variables. See README.md.
const WEB3FORMS_ACCESS_KEY: string = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Directly destructure the central reducer state for ultimate O(1) efficiency and compile-safety
  const {
    specs,
    tempInputs,
    topGraphic,
    topGraphicFile,
    bottomGraphic,
    bottomGraphicFile,
    loadingTop,
    loadingBottom,
    parseErrorTop,
    parseErrorBottom,
    viewSide,
    boardOrientation,
    isModalOpen,
    name,
    email,
    message,
    isSubmitting,
    submitStatus,
    submitError,
  } = state;

  // Use transition for slider adjustments to keep the UI super snappy
  const [, startTransition] = useTransition();

  // Unified specs change handler
  const handleSpecChange = (key: keyof SnowboardSpecs, value: SnowboardSpecs[keyof SnowboardSpecs]) => {
    startTransition(() => {
      dispatch({ type: 'SET_SPEC', key, value });
    });
  };

  const handleTextInputChange = (key: keyof typeof tempInputs, rawValue: string, factor: number) => {
    dispatch({ type: 'SET_TEMP_INPUT', key, value: rawValue });

    const parsed = parseFloat(rawValue);
    if (!isNaN(parsed)) {
      handleSpecChange(key as keyof SnowboardSpecs, parsed / factor);
    }
  };

  const handleTextInputBlur = (key: keyof typeof tempInputs, rawValue: string, minMeters: number, maxMeters: number, factor: number) => {
    let parsed = parseFloat(rawValue);
    if (isNaN(parsed)) {
      parsed = minMeters * factor; // Fallback to min
    }

    const clampedMeters = Math.max(minMeters, Math.min(maxMeters, parsed / factor));
    handleSpecChange(key as keyof SnowboardSpecs, clampedMeters);
    
    dispatch({ type: 'SET_TEMP_INPUT', key, value: (clampedMeters * factor).toFixed(1) });
  };

  // Convert uploaded graphics to WebGL textures
  const handleGraphicUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'top' | 'bottom') => {
    const file = e.target.files?.[0];
    if (!file) return;

    dispatch({ type: 'START_GRAPHIC_UPLOAD', target });

    try {
      const parsed = await processGraphicUpload(file);
      dispatch({ type: 'SET_GRAPHIC_SUCCESS', target, graphic: parsed, file });
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'Unknown parsing error';
      dispatch({ type: 'SET_GRAPHIC_ERROR', target, error: errMsg || 'Failed to parse image file.' });
    } finally {
      // Reset input value so same file can be uploaded again
      e.target.value = '';
    }
  };

  const removeGraphic = (target: 'top' | 'bottom') => {
    dispatch({ type: 'REMOVE_GRAPHIC', target });
  };

  // Handle email submission via Web3Forms
  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      dispatch({ type: 'SET_SUBMIT_ERROR', error: 'Name and Email are required fields.' });
      return;
    }

    if (name.trim().length < 2) {
      dispatch({ type: 'SET_SUBMIT_ERROR', error: 'Please enter a valid name (at least 2 characters).' });
      return;
    }

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.isValid) {
      dispatch({ type: 'SET_SUBMIT_ERROR', error: emailCheck.message || 'Please enter a valid email address.' });
      return;
    }

    if (!WEB3FORMS_ACCESS_KEY) {
      dispatch({ type: 'SET_SUBMIT_ERROR', error: 'Email inquiries are not set up yet (missing VITE_WEB3FORMS_ACCESS_KEY). You can still download the spec pack.' });
      return;
    }

    dispatch({ type: 'SET_SUBMITTING', submitting: true });

    try {
      const zip = new JSZip();
      
      // 1. Generate text specifications
      const textSpecs = generateTextSpecs({
        name,
        email,
        message,
        specs,
        topGraphicFile,
        bottomGraphicFile,
      });

      zip.file('specs.txt', textSpecs);

      if (topGraphicFile) {
        zip.file(`top-graphic-${topGraphicFile.name}`, topGraphicFile);
      }
      if (bottomGraphicFile) {
        zip.file(`base-graphic-${bottomGraphicFile.name}`, bottomGraphicFile);
      }

      // Generate ZIP blob and cast to File
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipFile = new File([zipBlob], `snowboard-design-${(specs.length * 100).toFixed(0)}cm.zip`, { type: 'application/zip' });

      // 2. Prepare Form Data for Web3Forms multi-part upload
      const formData = new FormData();
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.append('subject', `❄️ New Snowboard Design Inquiry: ${name} (${(specs.length * 100).toFixed(0)}cm)`);
      formData.append('from_name', name);
      formData.append('email', email);
      formData.append('message', textSpecs);
      
      // Attach the ZIP package! Web3Forms will receive it and attach it to the email natively!
      formData.append('attachment', zipFile);

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData, // Send Form Data directly
      });

      const result = await response.json();
      if (response.ok && result.success) {
        dispatch({ type: 'SET_SUBMIT_SUCCESS' });
      } else {
        throw new Error(result.message || 'Web3Forms API failed to process the inquiry.');
      }
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'Unknown submission error';
      dispatch({
        type: 'SET_SUBMIT_ERROR',
        error: errMsg || 'Failed to send specifications. Please try downloading the blueprint instead.',
      });
    }
  };

  // Download Local Specs text sheet and original graphic files inside a unified ZIP archive
  const handleDownloadSpecs = async () => {
    const textData = generateTextData({
      name,
      email,
      specs,
      topGraphicFile,
      bottomGraphicFile,
    });

    try {
      const zip = new JSZip();
      
      // Add specifications text sheet to zip
      zip.file('specs.txt', textData);

      // Add top graphic original file if uploaded
      if (topGraphicFile) {
        zip.file(`top-graphic-${topGraphicFile.name}`, topGraphicFile);
      }

      // Add bottom graphic original file if uploaded
      if (bottomGraphicFile) {
        zip.file(`base-graphic-${bottomGraphicFile.name}`, bottomGraphicFile);
      }

      // Generate the ZIP blob
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `snowboard-design-${(specs.length * 100).toFixed(0)}cm.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      console.error('Failed to generate ZIP download package:', err);
      alert('Failed to generate zip file. Downloading standard text file instead.');
      
      // Fallback to text download
      const blob = new Blob([textData], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `snowboard-design-${(specs.length * 100).toFixed(0)}cm.txt`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="app-container">
      {/* --- LEFT SIDE: 3D VIEWPORT --- */}
      <section className="viewer-section">
        <SnowboardScene
          specs={specs}
          topGraphic={topGraphic}
          bottomGraphic={bottomGraphic}
          viewSide={viewSide}
          boardOrientation={boardOrientation}
        />

        {/* Floating camera helpers */}
        <div className="viewer-ui-overlay-container">
          {/* Top row: Orientation Icons */}
          <CameraHelpers
            boardOrientation={boardOrientation}
            onChangeOrientation={(orientation) => dispatch({ type: 'SET_BOARD_ORIENTATION', orientation })}
          />

          {/* Bottom row: View Mode Tabs */}
          <ViewModeTabs
            viewSide={viewSide}
            onChangeViewSide={(side) => dispatch({ type: 'SET_VIEW_SIDE', side })}
          />
        </div>
      </section>

      {/* --- RIGHT SIDE: SIDEBAR CONTROLS --- */}
      <SidebarControls
        specs={specs}
        tempInputs={tempInputs}
        topGraphic={topGraphic}
        bottomGraphic={bottomGraphic}
        loadingTop={loadingTop}
        loadingBottom={loadingBottom}
        parseErrorTop={parseErrorTop}
        parseErrorBottom={parseErrorBottom}
        handleTextInputChange={handleTextInputChange}
        handleTextInputBlur={handleTextInputBlur}
        handleSpecChange={handleSpecChange}
        handleGraphicUpload={handleGraphicUpload}
        removeGraphic={removeGraphic}
        onOpenModal={() => dispatch({ type: 'SET_MODAL_OPEN', open: true })}
      />

      {/* --- EMAIL INQUIRY MODAL --- */}
      {isModalOpen && (
        <EmailInquiryModal
          specs={specs}
          topGraphic={topGraphic}
          bottomGraphic={bottomGraphic}
          name={name}
          email={email}
          message={message}
          isSubmitting={isSubmitting}
          submitStatus={submitStatus}
          submitError={submitError}
          onClose={() => dispatch({ type: 'SET_MODAL_OPEN', open: false })}
          onFormFieldChange={(key, value) => dispatch({ type: 'SET_FORM_FIELD', key, value })}
          onSubmitEmail={handleSubmitEmail}
          onDownloadSpecs={handleDownloadSpecs}
        />
      )}
    </div>
  );
}
