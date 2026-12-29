import { memo } from 'react';
import styled, { css } from 'styled-components';
import type { GraphicSlot } from '../../state/types';
import { mobile } from '../../styles/media';
import { Spinner } from '../../styles/Spinner';
import type { BoardSide } from '../../types';
import { validateSnowboardAspect } from '../../utils/psdParser';

interface GraphicUploadCardProps {
  title: string;
  /** Shown next to the thumbnail once a file is loaded. */
  uploadedLabel: string;
  thumbnailAlt: string;
  side: BoardSide;
  slot: GraphicSlot;
  onUpload: (side: BoardSide, file: File) => void;
  onRemove: (side: BoardSide) => void;
}

export const GraphicUploadCard = memo(function GraphicUploadCard({
  title,
  uploadedLabel,
  thumbnailAlt,
  side,
  slot,
  onUpload,
  onRemove,
}: GraphicUploadCardProps) {
  const { graphic, loading, error } = slot;
  const aspect = graphic && validateSnowboardAspect(graphic);

  return (
    <Card role="group" aria-label={title}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {graphic && <RemoveButton onClick={() => onRemove(side)}>Remove</RemoveButton>}
      </CardHeader>

      {!graphic ? (
        <FilePicker>
          <UploadButton disabled={loading}>{loading ? <Spinner /> : 'Upload PSD, PNG, or JPG'}</UploadButton>
          <input
            type="file"
            accept=".psd,.png,.jpg,.jpeg"
            aria-label={`Upload ${title}`}
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              // Clear the input so picking the same file again still fires a change.
              e.target.value = '';
              if (file) onUpload(side, file);
            }}
          />
        </FilePicker>
      ) : (
        <PreviewRow>
          <Thumbnail src={graphic.url} alt={thumbnailAlt} />
          <PreviewInfo>
            <FileName>{uploadedLabel}</FileName>
            <Dimensions>
              {graphic.width} x {graphic.height} px
            </Dimensions>
            {aspect && <Message $tone={aspect.isValid ? 'success' : 'warning'}>{aspect.message}</Message>}
          </PreviewInfo>
        </PreviewRow>
      )}
      {error && (
        <UploadError role="alert" $tone="warning">
          {error}
        </UploadError>
      )}
    </Card>
  );
});

const Card = styled.div`
  background-color: var(--bg-tertiary);
  border: 1px dashed var(--border-color);
  border-radius: 12px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--accent-color);
  }

  ${mobile} {
    padding: 12px;
    border-radius: 8px;
    gap: 8px;
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CardTitle = styled.span`
  font-size: 14px;
  font-weight: 600;

  ${mobile} {
    font-size: 12px;
  }
`;

const RemoveButton = styled.button`
  background: none;
  border: none;
  color: var(--error-color);
  font-size: 11px;
  cursor: pointer;
  text-decoration: underline;
  text-align: left;
  width: fit-content;
`;

/** The real file input is invisible and stretched over the styled button. */
const FilePicker = styled.div`
  position: relative;
  overflow: hidden;
  display: inline-block;
  width: 100%;

  input[type='file'] {
    position: absolute;
    left: 0;
    top: 0;
    opacity: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
  }
`;

const UploadButton = styled.button`
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;

  &:hover {
    background-color: var(--bg-tertiary);
    border-color: var(--text-muted);
  }

  ${mobile} {
    padding: 8px;
    font-size: 11px;
    border-radius: 6px;
  }
`;

const PreviewRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;

  ${mobile} {
    gap: 8px;
  }
`;

const Thumbnail = styled.img`
  width: 48px;
  height: 144px; /* elongated like a snowboard */
  border-radius: 4px;
  border: 1px solid var(--border-color);
  object-fit: cover;
  background-color: #000;

  ${mobile} {
    width: 36px;
    height: 108px;
  }
`;

const PreviewInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const FileName = styled.span`
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 250px;

  ${mobile} {
    font-size: 11px;
    max-width: 180px;
  }
`;

const Dimensions = styled.span`
  font-size: 11px;
  color: var(--text-muted);
  font-family: var(--font-mono);

  ${mobile} {
    font-size: 9px;
  }
`;

const tones = {
  success: css`
    background-color: rgba(16, 185, 129, 0.1);
    color: var(--success-color);
    border: 1px solid rgba(16, 185, 129, 0.2);
  `,
  warning: css`
    background-color: rgba(239, 68, 68, 0.08);
    color: #ff9f43;
    border: 1px solid rgba(255, 159, 67, 0.2);
  `,
};

const Message = styled.div<{ $tone: keyof typeof tones }>`
  font-size: 11px;
  padding: 8px 10px;
  border-radius: 6px;
  line-height: 1.4;
  ${(p) => tones[p.$tone]}

  ${mobile} {
    font-size: 9px;
    padding: 6px 8px;
  }
`;

const UploadError = styled(Message)`
  margin-top: 4px;
`;
