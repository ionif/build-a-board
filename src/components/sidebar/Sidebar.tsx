import { memo } from 'react';
import styled from 'styled-components';
import type { BoardSide, NoseShape, ProfileType, SidecutType, SnowboardSpecs, TailShape } from '../../types';
import type { AppState } from '../../state/types';
import { PrimaryButton } from '../../styles/buttons';
import { mobile } from '../../styles/media';
import { SIDECUT_TYPE_HINTS, sidecutRadiusHint } from '../../utils/specHints';
import { SPEC_FIELDS } from '../../utils/specs';
import type { NumericSpecKey } from '../../utils/specs';
import { CollapsibleSection } from './CollapsibleSection';
import { GraphicUploadCard } from './GraphicUploadCard';
import { MailIcon, ProfileIcon, TipShapeIcon } from './icons';
import { OptionButtons } from './OptionButtons';
import type { Option } from './OptionButtons';
import { SpecSlider } from './SpecSlider';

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

export const Sidebar = memo(function Sidebar({
  specs,
  graphics,
  onSpecChange,
  onUpload,
  onRemoveGraphic,
  onOpenInquiry,
}: SidebarProps) {
  // Every control gets the same stable `onSpecChange`, so each one re-renders only
  // when its own value changes.
  const slider = (key: NumericSpecKey) => (
    <SpecSlider key={key} field={SPEC_FIELDS[key]} value={specs[key]} onChange={onSpecChange} />
  );

  return (
    <Panel aria-label="Board settings">
      <Header>
        <h1>Build a board</h1>
        <p>Tweak physical parameters & overlay Photoshop graphic sheets</p>
      </Header>

      <Content>
        <CollapsibleSection title="1. Physical Dimensions">
          {slider('length')}
          {slider('waistWidth')}
          {slider('noseWidth')}
          {slider('tailWidth')}
          {slider('thickness')}
          <OptionButtons
            spaced
            name="sidecutType"
            label="Sidecut Type"
            options={SIDECUT_TYPES}
            value={specs.sidecutType}
            onChange={onSpecChange}
            hint={SIDECUT_TYPE_HINTS[specs.sidecutType]}
          />
          <SpecSlider
            spaced
            field={SPEC_FIELDS.sidecutRadius}
            value={specs.sidecutRadius}
            onChange={onSpecChange}
            hint={sidecutRadiusHint(specs.sidecutRadius)}
          />
        </CollapsibleSection>

        <CollapsibleSection title="2. Tail & Nose Shape">
          <OptionButtons
            name="noseShape"
            label="Nose Profile Shape"
            variant="shape"
            options={NOSE_SHAPES}
            value={specs.noseShape}
            onChange={onSpecChange}
          />
          <OptionButtons
            name="tailShape"
            label="Tail Profile Shape"
            variant="shape"
            options={TAIL_SHAPES}
            value={specs.tailShape}
            onChange={onSpecChange}
          />
        </CollapsibleSection>

        <CollapsibleSection title="3. Camber & Rocker">
          <OptionButtons
            name="profileType"
            label="Profile Type"
            variant="profile"
            options={PROFILES}
            value={specs.profileType}
            onChange={onSpecChange}
          />
          {specs.profileType !== 'flat' && slider('camberHeight')}
        </CollapsibleSection>

        <CollapsibleSection title="4. Binding Insert Setup">
          {slider('stanceWidth')}
          <SpecSlider
            field={SPEC_FIELDS.stanceOffset}
            value={specs.stanceOffset}
            onChange={onSpecChange}
            note="* Negative values indicate setback stance (closer to tail) for powder riding."
          />
        </CollapsibleSection>

        <CollapsibleSection title="5. Design Graphic Art sheets">
          <GraphicUploadCard
            title="Top Sheet Graphic"
            uploadedLabel="Uploaded Sheet"
            thumbnailAlt="Top sheet preview"
            side="top"
            slot={graphics.top}
            onUpload={onUpload}
            onRemove={onRemoveGraphic}
          />
          <GraphicUploadCard
            title="Base Sheet Graphic"
            uploadedLabel="Uploaded Base"
            thumbnailAlt="Base preview"
            side="bottom"
            slot={graphics.bottom}
            onUpload={onUpload}
            onRemove={onRemoveGraphic}
          />
        </CollapsibleSection>
      </Content>

      <Actions>
        <PrimaryButton onClick={onOpenInquiry}>
          <MailIcon />
          Send Inquiry to Shop
        </PrimaryButton>
      </Actions>
    </Panel>
  );
});

const Panel = styled.section`
  width: 420px;
  height: 100%;
  background-color: var(--bg-secondary);
  border-left: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: -5px 0 25px rgba(0, 0, 0, 0.2);

  ${mobile} {
    width: 100%;
    height: 58vh;
    flex: 1;
    border-left: none;
    -webkit-overflow-scrolling: touch;
  }
`;

const Header = styled.header`
  padding: 24px;
  border-bottom: 1px solid var(--border-color);
  background: linear-gradient(135deg, var(--bg-tertiary), var(--bg-secondary));

  h1 {
    font-size: 24px;
    font-weight: 800;
    color: var(--text-main);
    letter-spacing: -0.5px;
    line-height: 1.2;
  }

  p {
    font-size: 13px;
    color: var(--text-muted);
    margin-top: 6px;
  }

  ${mobile} {
    padding: 16px;

    h1 {
      font-size: 18px;
    }

    p {
      font-size: 11px;
      margin-top: 4px;
    }
  }
`;

const Content = styled.div`
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  flex: 1;

  ${mobile} {
    padding: 16px;
    gap: 20px;
  }
`;

const Actions = styled.div`
  padding: 24px;
  border-top: 1px solid var(--border-color);
  background-color: var(--bg-tertiary);
  display: flex;
  flex-direction: column;
  gap: 12px;

  ${mobile} {
    padding: 16px;
    gap: 8px;
  }
`;
