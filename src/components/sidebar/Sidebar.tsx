import type { BoardSide, NoseShape, ProfileType, SidecutType, SnowboardSpecs, TailShape } from '../../types';
import type { AppState } from '../../state/types';
import { SIDECUT_TYPE_HINTS, sidecutRadiusHint } from '../../utils/specHints';
import { SPEC_FIELDS } from '../../utils/specs';
import type { NumericSpecKey } from '../../utils/specs';
import { CollapsibleSection } from './CollapsibleSection';
import { GraphicUploadCard } from './GraphicUploadCard';
import { Hint } from './Hint';
import { MailIcon, ProfileIcon, TipShapeIcon } from './icons';
import { OptionButtons } from './OptionButtons';
import type { Option } from './OptionButtons';
import { SpecSlider } from './SpecSlider';
import './Sidebar.css';

const SIDECUT_TYPES: Option<SidecutType>[] = [
  { value: 'radial', label: 'Radial' },
  { value: 'progressive', label: 'Progressive' },
  { value: 'linear', label: 'Linear' },
];

const NOSE_SHAPES: Option<NoseShape>[] = [
  { value: 'rounded', label: 'Rounded', icon: <TipShapeIcon shape="rounded" /> },
  { value: 'blunt', label: 'Blunt', icon: <TipShapeIcon shape="blunt" /> },
  { value: 'pintail', label: 'Pintail', icon: <TipShapeIcon shape="pintail" /> },
];

const TAIL_SHAPES: Option<TailShape>[] = [
  ...NOSE_SHAPES,
  { value: 'swallowtail', label: 'Swallow', icon: <TipShapeIcon shape="swallowtail" /> },
];

const PROFILES: Option<ProfileType>[] = [
  { value: 'camber', label: 'Camber', icon: <ProfileIcon profile="camber" /> },
  { value: 'rocker', label: 'Rocker', icon: <ProfileIcon profile="rocker" /> },
  { value: 'flat', label: 'Flat', icon: <ProfileIcon profile="flat" /> },
];

interface SidebarProps {
  specs: SnowboardSpecs;
  graphics: AppState['graphics'];
  onSpecChange: <K extends keyof SnowboardSpecs>(key: K, value: SnowboardSpecs[K]) => void;
  onUpload: (side: BoardSide, file: File) => void;
  onRemoveGraphic: (side: BoardSide) => void;
  onOpenInquiry: () => void;
}

export function Sidebar({ specs, graphics, onSpecChange, onUpload, onRemoveGraphic, onOpenInquiry }: SidebarProps) {
  const slider = (key: NumericSpecKey) => (
    <SpecSlider key={key} field={SPEC_FIELDS[key]} value={specs[key]} onChange={(value) => onSpecChange(key, value)} />
  );

  return (
    <section className="controls-section">
      <header className="controls-header">
        <h1>Build a board</h1>
        <p>Tweak physical parameters & overlay Photoshop graphic sheets</p>
      </header>

      <div className="controls-content">
        <CollapsibleSection title="1. Physical Dimensions">
          {slider('length')}
          {slider('waistWidth')}
          {slider('noseWidth')}
          {slider('tailWidth')}
          {slider('thickness')}
          <OptionButtons
            className="spaced"
            label="Sidecut Type"
            options={SIDECUT_TYPES}
            value={specs.sidecutType}
            onChange={(value) => onSpecChange('sidecutType', value)}
          >
            <Hint hint={SIDECUT_TYPE_HINTS[specs.sidecutType]} />
          </OptionButtons>
          <SpecSlider
            className="spaced"
            field={SPEC_FIELDS.sidecutRadius}
            value={specs.sidecutRadius}
            onChange={(value) => onSpecChange('sidecutRadius', value)}
          >
            <Hint hint={sidecutRadiusHint(specs.sidecutRadius)} />
          </SpecSlider>
        </CollapsibleSection>

        <CollapsibleSection title="2. Tail & Nose Shape">
          <OptionButtons
            label="Nose Profile Shape"
            variant="shape"
            options={NOSE_SHAPES}
            value={specs.noseShape}
            onChange={(value) => onSpecChange('noseShape', value)}
          />
          <OptionButtons
            label="Tail Profile Shape"
            variant="shape"
            options={TAIL_SHAPES}
            value={specs.tailShape}
            onChange={(value) => onSpecChange('tailShape', value)}
          />
        </CollapsibleSection>

        <CollapsibleSection title="3. Camber & Rocker">
          <OptionButtons
            label="Profile Type"
            variant="profile"
            options={PROFILES}
            value={specs.profileType}
            onChange={(value) => onSpecChange('profileType', value)}
          />
          {specs.profileType !== 'flat' && slider('camberHeight')}
        </CollapsibleSection>

        <CollapsibleSection title="4. Binding Insert Setup">
          {slider('stanceWidth')}
          <SpecSlider
            field={SPEC_FIELDS.stanceOffset}
            value={specs.stanceOffset}
            onChange={(value) => onSpecChange('stanceOffset', value)}
          >
            <span className="input-helper-text">
              * Negative values indicate setback stance (closer to tail) for powder riding.
            </span>
          </SpecSlider>
        </CollapsibleSection>

        <CollapsibleSection title="5. Design Graphic Art sheets">
          <GraphicUploadCard
            title="Top Sheet Graphic"
            uploadedLabel="Uploaded Sheet"
            thumbnailAlt="Top sheet preview"
            slot={graphics.top}
            onUpload={(file) => onUpload('top', file)}
            onRemove={() => onRemoveGraphic('top')}
          />
          <GraphicUploadCard
            title="Base Sheet Graphic"
            uploadedLabel="Uploaded Base"
            thumbnailAlt="Base preview"
            slot={graphics.bottom}
            onUpload={(file) => onUpload('bottom', file)}
            onRemove={() => onRemoveGraphic('bottom')}
          />
        </CollapsibleSection>
      </div>

      <div className="sidebar-actions">
        <button className="primary-btn" onClick={onOpenInquiry}>
          <MailIcon />
          Send Inquiry to Shop
        </button>
      </div>
    </section>
  );
}
