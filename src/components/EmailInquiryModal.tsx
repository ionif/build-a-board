import type { SnowboardSpecs } from '../utils/snowboardGeometry';
import type { AppState } from '../types/appTypes';
import { SnowboardSchematics } from './SnowboardSchematics';
import { validateEmailAddress } from '../utils/emailValidator';

interface EmailInquiryModalProps {
  specs: SnowboardSpecs;
  topGraphic: AppState['topGraphic'];
  bottomGraphic: AppState['bottomGraphic'];
  name: string;
  email: string;
  message: string;
  isSubmitting: boolean;
  submitStatus: AppState['submitStatus'];
  submitError: string;
  onClose: () => void;
  onFormFieldChange: (key: 'name' | 'email' | 'message', value: string) => void;
  onSubmitEmail: (e: React.FormEvent) => void;
  onDownloadSpecs: () => void;
}

export function EmailInquiryModal({
  specs,
  topGraphic,
  bottomGraphic,
  name,
  email,
  message,
  isSubmitting,
  submitStatus,
  submitError,
  onClose,
  onFormFieldChange,
  onSubmitEmail,
  onDownloadSpecs,
}: EmailInquiryModalProps) {
  // Only flag fields once a submit attempt has actually failed, so the form
  // doesn't show errors before the user has had a chance to type anything.
  const nameInvalid = submitStatus === 'error' && (!name.trim() || name.trim().length < 2);
  const emailInvalid = submitStatus === 'error' && (!email.trim() || !validateEmailAddress(email).isValid);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>Send Design Specification</h2>
          <button className="close-modal-btn" onClick={onClose}>
            &times;
          </button>
        </header>

        <div className="modal-body">
          {/* Informative tips */}
          <div className="instructions-alert">
            Submit this form to send your dimensions directly to the shop builder. You can also download your physical specs as a blueprint using the button below.
          </div>

          {/* Specs Summary List */}
          <div className="specs-summary-table">
            <div className="specs-summary-row">
              <span className="specs-label">Board Length:</span>
              <span className="specs-val">{(specs.length * 100).toFixed(0)} cm</span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Waist / Nose / Tail Width:</span>
              <span className="specs-val">
                {(specs.waistWidth * 100).toFixed(1)} / {(specs.noseWidth * 100).toFixed(1)} / {(specs.tailWidth * 100).toFixed(1)} cm
              </span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Profile Curve Style:</span>
              <span className="specs-val">{specs.profileType.toUpperCase()} ({(specs.camberHeight * 1000).toFixed(1)} mm)</span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Nose / Tail Profile Tip:</span>
              <span className="specs-val">{specs.noseShape.toUpperCase()} / {specs.tailShape.toUpperCase()}</span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Sidecut Type:</span>
              <span className="specs-val">{(specs.sidecutType || 'radial').toUpperCase()}</span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Sidecut Radius:</span>
              <span className="specs-val">{specs.sidecutRadius.toFixed(2)} m</span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Stance Width / Offset:</span>
              <span className="specs-val">
                {(specs.stanceWidth / 0.0254).toFixed(1)} in / {specs.stanceOffset === 0 ? 'Centered' : `${Math.abs(specs.stanceOffset * 100).toFixed(1)} cm ${specs.stanceOffset < 0 ? 'Setback' : 'Forward'}`}
              </span>
            </div>
            <div className="specs-summary-row">
              <span className="specs-label">Uploaded Graphics:</span>
              <span className="specs-val">
                Top: {topGraphic ? 'YES' : 'NO'} | Base: {bottomGraphic ? 'YES' : 'NO'}
              </span>
            </div>
          </div>

          {/* Live Technical Blueprint Schematics */}
          <SnowboardSchematics specs={specs} />

          {/* Contact and Inquiry Form */}
          <form onSubmit={onSubmitEmail} className="contact-form" noValidate>
            <div className="form-field">
              <label htmlFor="user-name">Your Name</label>
              <input
                id="user-name"
                type="text"
                required
                className={`form-input ${nameInvalid ? 'input-error' : ''}`}
                placeholder="Enter your name"
                value={name}
                onChange={(e) => onFormFieldChange('name', e.target.value)}
              />
              {nameInvalid && <span className="field-error-text">Please enter your name.</span>}
            </div>

            <div className="form-field">
              <label htmlFor="user-email">Email Address</label>
              <input
                id="user-email"
                type="email"
                required
                className={`form-input ${emailInvalid ? 'input-error' : ''}`}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => onFormFieldChange('email', e.target.value)}
              />
              {emailInvalid && <span className="field-error-text">Please enter a valid email address.</span>}
            </div>

            <div className="form-field">
              <label htmlFor="user-msg">Message / Custom Requests</label>
              <textarea
                id="user-msg"
                rows={3}
                className="form-input"
                placeholder="E.g. insert pattern adjustments, carbon stringer placements, flex preferences..."
                value={message}
                onChange={(e) => onFormFieldChange('message', e.target.value)}
                style={{ resize: 'vertical', minHeight: '80px' }}
              />
            </div>

            {submitStatus === 'success' && (
              <div className="form-status success">
                🎉 Success! Your custom design specifications have been successfully sent to the snowboard shop. We will contact you soon regarding high-resolution file submission.
              </div>
            )}

            {submitStatus === 'error' && !nameInvalid && !emailInvalid && (
              <div className="form-status error">
                ❌ Error: {submitError || 'An unexpected error occurred while sending the email.'}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button
                type="button"
                className="secondary-btn"
                onClick={onDownloadSpecs}
                style={{ flex: 1 }}
              >
                Download Specs Sheet
              </button>
              <button
                type="submit"
                className="primary-btn"
                disabled={isSubmitting}
                style={{ flex: 1.2 }}
              >
                {isSubmitting ? <div className="spinner" /> : 'Send Specs to Shop'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
