import type { FormEvent } from 'react';
import type { SnowboardSpecs } from '../../types';
import type { InquiryForm } from '../../state/types';
import { classNames } from '../../utils/classNames';
import { validateEmailAddress } from '../../utils/emailValidator';
import { isNameValid } from '../../utils/inquiry';
import { Schematics } from './Schematics';
import './InquiryModal.css';

interface InquiryModalProps {
  specs: SnowboardSpecs;
  hasTopGraphic: boolean;
  hasBottomGraphic: boolean;
  form: InquiryForm;
  isSending: boolean;
  sendStatus: 'idle' | 'success' | 'error';
  sendError: string;
  onClose: () => void;
  onFieldChange: (field: keyof InquiryForm, value: string) => void;
  onSend: () => void;
  onDownload: () => void;
}

function describeStance(offset: number): string {
  if (offset === 0) return 'Centered';
  return `${Math.abs(offset * 100).toFixed(1)} cm ${offset < 0 ? 'Setback' : 'Forward'}`;
}

function summaryRows(specs: SnowboardSpecs, hasTop: boolean, hasBottom: boolean): [string, string][] {
  const cm = (meters: number) => (meters * 100).toFixed(1);
  const yesNo = (value: boolean) => (value ? 'YES' : 'NO');
  return [
    ['Board Length:', `${(specs.length * 100).toFixed(0)} cm`],
    ['Waist / Nose / Tail Width:', `${cm(specs.waistWidth)} / ${cm(specs.noseWidth)} / ${cm(specs.tailWidth)} cm`],
    ['Profile Curve Style:', `${specs.profileType.toUpperCase()} (${(specs.camberHeight * 1000).toFixed(1)} mm)`],
    ['Nose / Tail Profile Tip:', `${specs.noseShape.toUpperCase()} / ${specs.tailShape.toUpperCase()}`],
    ['Sidecut Type:', specs.sidecutType.toUpperCase()],
    ['Sidecut Radius:', `${specs.sidecutRadius.toFixed(2)} m`],
    ['Stance Width / Offset:', `${(specs.stanceWidth / 0.0254).toFixed(1)} in / ${describeStance(specs.stanceOffset)}`],
    ['Uploaded Graphics:', `Top: ${yesNo(hasTop)} | Base: ${yesNo(hasBottom)}`],
  ];
}

export function InquiryModal({
  specs,
  hasTopGraphic,
  hasBottomGraphic,
  form,
  isSending,
  sendStatus,
  sendError,
  onClose,
  onFieldChange,
  onSend,
  onDownload,
}: InquiryModalProps) {
  // Only flag fields after a failed send, not before the user has typed anything.
  const nameInvalid = sendStatus === 'error' && !isNameValid(form.name);
  const emailInvalid = sendStatus === 'error' && !validateEmailAddress(form.email).isValid;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSend();
  };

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
          <div className="instructions-alert">
            Submit this form to send your dimensions directly to the shop builder. You can also download your physical specs as a blueprint using the button below.
          </div>

          <div className="specs-summary-table">
            {summaryRows(specs, hasTopGraphic, hasBottomGraphic).map(([label, value]) => (
              <div key={label} className="specs-summary-row">
                <span className="specs-label">{label}</span>
                <span className="specs-val">{value}</span>
              </div>
            ))}
          </div>

          <Schematics specs={specs} />

          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            <div className="form-field">
              <label htmlFor="user-name">Your Name</label>
              <input
                id="user-name"
                type="text"
                required
                className={classNames('form-input', nameInvalid && 'input-error')}
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) => onFieldChange('name', e.target.value)}
              />
              {nameInvalid && <span className="field-error-text">Please enter your name.</span>}
            </div>

            <div className="form-field">
              <label htmlFor="user-email">Email Address</label>
              <input
                id="user-email"
                type="email"
                required
                className={classNames('form-input', emailInvalid && 'input-error')}
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => onFieldChange('email', e.target.value)}
              />
              {emailInvalid && <span className="field-error-text">Please enter a valid email address.</span>}
            </div>

            <div className="form-field">
              <label htmlFor="user-msg">Message / Custom Requests</label>
              <textarea
                id="user-msg"
                rows={3}
                className="form-input message-input"
                placeholder="E.g. insert pattern adjustments, carbon stringer placements, flex preferences..."
                value={form.message}
                onChange={(e) => onFieldChange('message', e.target.value)}
              />
            </div>

            {sendStatus === 'success' && (
              <div className="form-status success">
                🎉 Success! Your custom design specifications have been successfully sent to the snowboard shop. We will contact you soon regarding high-resolution file submission.
              </div>
            )}

            {sendStatus === 'error' && !nameInvalid && !emailInvalid && (
              <div className="form-status error">
                ❌ Error: {sendError || 'An unexpected error occurred while sending the email.'}
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={onDownload}>
                Download Specs Sheet
              </button>
              <button type="submit" className="primary-btn" disabled={isSending}>
                {isSending ? <div className="spinner" /> : 'Send Specs to Shop'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
