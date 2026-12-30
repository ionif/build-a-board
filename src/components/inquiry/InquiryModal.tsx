import type { ChangeEvent, FormEvent } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { PrimaryButton, SecondaryButton } from '../../styles/buttons';
import { mobile } from '../../styles/media';
import { Spinner } from '../../styles/Spinner';
import type { SnowboardSpecs } from '../../types';
import type { InquiryForm } from '../../state/types';
import { validateEmailAddress } from '../../utils/emailValidator';
import { isNameValid } from '../../utils/inquiry';
import { Schematics } from './Schematics';

interface InquiryModalProps {
  specs: SnowboardSpecs;
  hasTopGraphic: boolean;
  hasBottomGraphic: boolean;
  form: InquiryForm;
  isSending: boolean;
  sendStatus: 'idle' | 'success' | 'error';
  sendError: string;
  packAttached: boolean;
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
  packAttached,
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
    <Overlay onClick={onClose}>
      <Card role="dialog" aria-modal="true" aria-labelledby="inquiry-title" onClick={(e) => e.stopPropagation()}>
        <Header>
          <h2 id="inquiry-title">Send Design Specification</h2>
          <CloseButton aria-label="Close" onClick={onClose}>
            &times;
          </CloseButton>
        </Header>

        <Body>
          <Intro>
            Submit this form to send your dimensions directly to the shop builder. You can also download your physical specs as a blueprint using the button below.
          </Intro>

          <Summary aria-label="Specification summary">
            {summaryRows(specs, hasTopGraphic, hasBottomGraphic).map(([label, value]) => (
              <SummaryRow key={label}>
                <SummaryLabel>{label}</SummaryLabel>
                <SummaryValue>{value}</SummaryValue>
              </SummaryRow>
            ))}
          </Summary>

          <Schematics specs={specs} />

          <Form onSubmit={handleSubmit} noValidate>
            <Field>
              <label htmlFor="user-name">Your Name</label>
              <Input
                id="user-name"
                type="text"
                required
                aria-invalid={nameInvalid}
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) => onFieldChange('name', e.target.value)}
              />
              {nameInvalid && <FieldError role="alert">Please enter your name.</FieldError>}
            </Field>

            <Field>
              <label htmlFor="user-email">Email Address</label>
              <Input
                id="user-email"
                type="email"
                required
                aria-invalid={emailInvalid}
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => onFieldChange('email', e.target.value)}
              />
              {emailInvalid && <FieldError role="alert">Please enter a valid email address.</FieldError>}
            </Field>

            <Field>
              <label htmlFor="user-msg">Message / Custom Requests</label>
              <MessageInput
                as="textarea"
                id="user-msg"
                rows={3}
                placeholder="E.g. insert pattern adjustments, carbon stringer placements, flex preferences..."
                value={form.message}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onFieldChange('message', e.target.value)}
              />
            </Field>

            {sendStatus === 'success' && (
              <Status role="status" $tone="success">
                🎉 Success! Your custom design specifications have been successfully sent to the snowboard shop. We will contact you soon regarding high-resolution file submission.
                {!packAttached && ' Your files could not go with the email, so please download your design pack below and keep it handy for the shop.'}
              </Status>
            )}

            {sendStatus === 'error' && !nameInvalid && !emailInvalid && (
              <Status role="alert" $tone="error">
                ❌ Error: {sendError || 'An unexpected error occurred while sending the email.'}
              </Status>
            )}

            <Actions>
              <DownloadButton type="button" onClick={onDownload}>
                Download Specs Sheet
              </DownloadButton>
              <SendButton type="submit" disabled={isSending}>
                {isSending ? <Spinner /> : 'Send Specs to Shop'}
              </SendButton>
            </Actions>
          </Form>
        </Body>
      </Card>
    </Overlay>
  );
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: ${fadeIn} 0.3s ease;
`;

const Card = styled.div`
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  width: 520px;
  max-width: 90%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.5);
  animation: ${slideUp} 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;

  ${mobile} {
    border-radius: 12px;
  }
`;

const Header = styled.header`
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    font-size: 20px;
    font-weight: 800;
  }

  ${mobile} {
    padding: 14px 16px;

    h2 {
      font-size: 16px;
    }
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 24px;
  cursor: pointer;

  &:hover {
    color: var(--text-main);
  }
`;

const Body = styled.div`
  padding: 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;

  ${mobile} {
    padding: 16px;
    gap: 14px;
  }
`;

const Intro = styled.div`
  background-color: rgba(36, 74, 115, 0.08);
  border: 1px solid rgba(36, 74, 115, 0.2);
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;

  ${mobile} {
    padding: 10px 12px;
    font-size: 10px;
  }
`;

const Summary = styled.div`
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  ${mobile} {
    padding: 12px;
    gap: 8px;
    border-radius: 8px;
  }
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  border-bottom: 1px solid rgba(44, 47, 58, 0.4);
  padding-bottom: 6px;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  ${mobile} {
    font-size: 11px;
    padding-bottom: 4px; /* the last row keeps 0: :last-child above is more specific */
  }
`;

const SummaryLabel = styled.span`
  color: var(--text-muted);
`;

const SummaryValue = styled.span`
  font-weight: bold;
  font-family: var(--font-mono);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;

  ${mobile} {
    gap: 12px;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  ${mobile} {
    label {
      font-size: 10px;
    }
  }
`;

const Input = styled.input`
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-family: var(--font-sans);
  outline: none;
  transition: all 0.2s ease;

  &:focus {
    border-color: var(--accent-color);
    box-shadow: 0 0 0 2px var(--accent-bg);
  }

  &[aria-invalid='true'] {
    border-color: var(--error-color);
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.15);
  }

  ${mobile} {
    padding: 10px;
    font-size: 12px;
    border-radius: 6px;
  }
`;

const MessageInput = styled(Input)`
  resize: vertical;
  min-height: 80px;
`;

const FieldError = styled.span`
  font-size: 11px;
  color: var(--error-color);

  ${mobile} {
    font-size: 10px;
  }
`;

const statusTones = {
  success: css`
    background-color: rgba(16, 185, 129, 0.15);
    border: 1px solid var(--success-color);
    color: var(--success-color);
  `,
  error: css`
    background-color: rgba(239, 68, 68, 0.15);
    border: 1px solid var(--error-color);
    color: var(--error-color);
  `,
};

const Status = styled.div<{ $tone: keyof typeof statusTones }>`
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
  ${(p) => statusTones[p.$tone]}

  ${mobile} {
    padding: 10px;
    font-size: 11px;
    border-radius: 6px;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 10px;
`;

const DownloadButton = styled(SecondaryButton)`
  flex: 1;
`;

const SendButton = styled(PrimaryButton)`
  flex: 1.2;
`;
