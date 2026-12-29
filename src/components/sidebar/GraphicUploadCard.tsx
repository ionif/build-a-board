import { memo } from 'react';
import type { BoardSide } from '../../types';
import type { GraphicSlot } from '../../state/types';
import { classNames } from '../../utils/classNames';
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
    <div className="upload-card">
      <div className="upload-card-header">
        <span className="upload-card-title">{title}</span>
        {graphic && (
          <button className="remove-btn" onClick={() => onRemove(side)}>
            Remove
          </button>
        )}
      </div>

      {!graphic ? (
        <div className="file-input-wrapper">
          <button className="upload-btn" disabled={loading}>
            {loading ? <div className="spinner" /> : 'Upload PSD, PNG, or JPG'}
          </button>
          <input
            type="file"
            accept=".psd,.png,.jpg,.jpeg"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              // Clear the input so picking the same file again still fires a change.
              e.target.value = '';
              if (file) onUpload(side, file);
            }}
          />
        </div>
      ) : (
        <div className="preview-row">
          <img src={graphic.url} className="preview-thumbnail" alt={thumbnailAlt} />
          <div className="preview-info">
            <span className="preview-filename">{uploadedLabel}</span>
            <span className="preview-dimensions">
              {graphic.width} x {graphic.height} px
            </span>
            {aspect && (
              <div className={classNames('validation-message', aspect.isValid ? 'success' : 'warning')}>
                {aspect.message}
              </div>
            )}
          </div>
        </div>
      )}
      {error && <div className="validation-message warning upload-error">{error}</div>}
    </div>
  );
});
