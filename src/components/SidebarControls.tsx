import { useState } from 'react';
import type { SnowboardSpecs } from '../utils/snowboardGeometry';
import type { AppState } from '../types/appTypes';
import type { ParsedGraphic } from '../utils/psdParser';
import { validateSnowboardAspect } from '../utils/psdParser';

function getSidecutTypeInfo(sidecutType: SnowboardSpecs['sidecutType'] | undefined): { label: string; description: string } {
  const type = sidecutType || 'radial';
  if (type === 'progressive') {
    return {
      label: 'Progressive — Blended Radius',
      description: 'Tighter curve near the feet for quick, easy turn initiation, opening into a longer radius toward the tips for a smooth, stable finish. The go-to shape on most modern all-mountain boards.',
    };
  }
  if (type === 'linear') {
    return {
      label: 'Linear — Straight Taper',
      description: 'A constant, straight-line taper from waist to tip/tail instead of a curved arc. Feels drawn-out and directional rather than "hooky" — common on directional pow/splitboards built for float and stability over tight carving.',
    };
  }
  return {
    label: 'Radial — Single Radius',
    description: 'A classic constant-radius arc, matching the number set below throughout the whole turn. Predictable and easy to read — the traditional choice for all-around carving.',
  };
}

function getSidecutFeel(radiusMeters: number): { label: string; description: string } {
  if (radiusMeters <= 7.0) {
    return {
      label: 'Playful & Quick',
      description: 'Snappy edge-to-edge — ideal for short-radius turns, moguls, and tight tree runs. Less stable at high speed.',
    };
  }
  if (radiusMeters <= 7.6) {
    return {
      label: 'All-Mountain',
      description: 'A do-it-all middle ground — comfortable making medium-size turns on groomers and mixed terrain.',
    };
  }
  if (radiusMeters <= 8.8) {
    return {
      label: 'Carve-Oriented',
      description: 'Favors longer, drawn-out arcs — great for confident carving and cruising at moderate-to-high speed.',
    };
  }
  return {
    label: 'Stable & Fast',
    description: 'Holds a long, straight-ish edge — best for big sweeping turns and high-speed straightlining. Harder to turn quickly.',
  };
}

interface SidebarControlsProps {
  specs: SnowboardSpecs;
  tempInputs: AppState['tempInputs'];
  topGraphic: ParsedGraphic | null;
  bottomGraphic: ParsedGraphic | null;
  loadingTop: boolean;
  loadingBottom: boolean;
  parseErrorTop: string | null;
  parseErrorBottom: string | null;
  handleTextInputChange: (key: keyof AppState['tempInputs'], rawValue: string, factor: number) => void;
  handleTextInputBlur: (key: keyof AppState['tempInputs'], rawValue: string, minMeters: number, maxMeters: number, factor: number) => void;
  handleSpecChange: (key: keyof SnowboardSpecs, value: SnowboardSpecs[keyof SnowboardSpecs]) => void;
  handleGraphicUpload: (e: React.ChangeEvent<HTMLInputElement>, target: 'top' | 'bottom') => void;
  removeGraphic: (target: 'top' | 'bottom') => void;
  onOpenModal: () => void;
}

export function SidebarControls({
  specs,
  tempInputs,
  topGraphic,
  bottomGraphic,
  loadingTop,
  loadingBottom,
  parseErrorTop,
  parseErrorBottom,
  handleTextInputChange,
  handleTextInputBlur,
  handleSpecChange,
  handleGraphicUpload,
  removeGraphic,
  onOpenModal,
}: SidebarControlsProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    dimensions: true,
    shape: true,
    camber: true,
    binding: true,
    graphics: true,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sidecutFeel = getSidecutFeel(specs.sidecutRadius);
  const sidecutTypeInfo = getSidecutTypeInfo(specs.sidecutType);

  return (
    <section className="controls-section">
      <header className="controls-header">
        <h1>Build a board</h1>
        <p>Tweak physical parameters & overlay Photoshop graphic sheets</p>
      </header>

      <div className="controls-content">
        {/* 1. Dimensions Group */}
        <div className="control-group">
          <button
            type="button"
            className="group-title-toggle"
            aria-expanded={openSections.dimensions}
            onClick={() => toggleSection('dimensions')}
          >
            <h2 className="group-title">1. Physical Dimensions</h2>
            <svg
              className={`group-chevron ${openSections.dimensions ? 'open' : ''}`}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`control-group-body ${openSections.dimensions ? '' : 'collapsed'}`}>
          <div className="control-group-body-inner">
          {/* Length */}
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Length</span>
              <div className="slider-value-row">
                <input
                  id="input-length"
                  type="number"
                  className="slider-value-input"
                  min="135"
                  max="205"
                  step="0.1"
                  value={tempInputs.length}
                  onChange={(e) => handleTextInputChange('length', e.target.value, 100)}
                  onBlur={(e) => handleTextInputBlur('length', e.target.value, 1.35, 2.05, 100)}
                />
                <span className="slider-unit">cm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="1.35"
              max="2.05"
              step="0.01"
              value={specs.length}
              onChange={(e) => handleSpecChange('length', parseFloat(e.target.value))}
            />
          </div>

          {/* Waist Width */}
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Waist Width</span>
              <div className="slider-value-row">
                <input
                  id="input-waistWidth"
                  type="number"
                  className="slider-value-input"
                  min="23.0"
                  max="27.0"
                  step="0.1"
                  value={tempInputs.waistWidth}
                  onChange={(e) => handleTextInputChange('waistWidth', e.target.value, 100)}
                  onBlur={(e) => handleTextInputBlur('waistWidth', e.target.value, 0.23, 0.27, 100)}
                />
                <span className="slider-unit">cm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="0.23"
              max="0.27"
              step="0.005"
              value={specs.waistWidth}
              onChange={(e) => handleSpecChange('waistWidth', parseFloat(e.target.value))}
            />
          </div>

          {/* Nose Width */}
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Nose Width</span>
              <div className="slider-value-row">
                <input
                  id="input-noseWidth"
                  type="number"
                  className="slider-value-input"
                  min="28.0"
                  max="32.0"
                  step="0.1"
                  value={tempInputs.noseWidth}
                  onChange={(e) => handleTextInputChange('noseWidth', e.target.value, 100)}
                  onBlur={(e) => handleTextInputBlur('noseWidth', e.target.value, 0.28, 0.32, 100)}
                />
                <span className="slider-unit">cm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="0.28"
              max="0.32"
              step="0.005"
              value={specs.noseWidth}
              onChange={(e) => handleSpecChange('noseWidth', parseFloat(e.target.value))}
            />
          </div>

          {/* Tail Width */}
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Tail Width</span>
              <div className="slider-value-row">
                <input
                  id="input-tailWidth"
                  type="number"
                  className="slider-value-input"
                  min="28.0"
                  max="32.0"
                  step="0.1"
                  value={tempInputs.tailWidth}
                  onChange={(e) => handleTextInputChange('tailWidth', e.target.value, 100)}
                  onBlur={(e) => handleTextInputBlur('tailWidth', e.target.value, 0.28, 0.32, 100)}
                />
                <span className="slider-unit">cm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="0.28"
              max="0.32"
              step="0.005"
              value={specs.tailWidth}
              onChange={(e) => handleSpecChange('tailWidth', parseFloat(e.target.value))}
            />
          </div>

          {/* Core Thickness */}
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Core Thickness</span>
              <div className="slider-value-row">
                <input
                  id="input-thickness"
                  type="number"
                  className="slider-value-input"
                  min="4.0"
                  max="8.0"
                  step="0.1"
                  value={tempInputs.thickness}
                  onChange={(e) => handleTextInputChange('thickness', e.target.value, 1000)}
                  onBlur={(e) => handleTextInputBlur('thickness', e.target.value, 0.004, 0.008, 1000)}
                />
                <span className="slider-unit">mm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="0.004"
              max="0.008"
              step="0.0005"
              value={specs.thickness}
              onChange={(e) => handleSpecChange('thickness', parseFloat(e.target.value))}
            />
          </div>

          {/* Sidecut Type */}
          <div className="slider-container" style={{ marginTop: '12px' }}>
            <span className="slider-label-row" style={{ marginBottom: '6px' }}>Sidecut Type</span>
            <div className="btn-toggle-group">
              <button
                className={`toggle-btn ${(specs.sidecutType || 'radial') === 'radial' ? 'active' : ''}`}
                onClick={() => handleSpecChange('sidecutType', 'radial')}
              >
                Radial
              </button>
              <button
                className={`toggle-btn ${specs.sidecutType === 'progressive' ? 'active' : ''}`}
                onClick={() => handleSpecChange('sidecutType', 'progressive')}
              >
                Progressive
              </button>
              <button
                className={`toggle-btn ${specs.sidecutType === 'linear' ? 'active' : ''}`}
                onClick={() => handleSpecChange('sidecutType', 'linear')}
              >
                Linear
              </button>
            </div>
            <div className="sidecut-feel">
              <span className="sidecut-feel-label">{sidecutTypeInfo.label}</span>
              <span className="sidecut-feel-desc">{sidecutTypeInfo.description}</span>
            </div>
          </div>

          {/* Sidecut Radius */}
          <div className="slider-container" style={{ marginTop: '12px' }}>
            <div className="slider-label-row">
              <span className="slider-label">Sidecut Radius</span>
              <div className="slider-value-row">
                <input
                  id="input-sidecutRadius"
                  type="number"
                  className="slider-value-input"
                  min="6.0"
                  max="10.0"
                  step="0.01"
                  value={tempInputs.sidecutRadius}
                  onChange={(e) => handleTextInputChange('sidecutRadius', e.target.value, 1)}
                  onBlur={(e) => handleTextInputBlur('sidecutRadius', e.target.value, 6.0, 10.0, 1)}
                />
                <span className="slider-unit">m</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="6.0"
              max="10.0"
              step="0.01"
              value={specs.sidecutRadius}
              onChange={(e) => handleSpecChange('sidecutRadius', parseFloat(e.target.value))}
            />
            <div className="sidecut-feel">
              <span className="sidecut-feel-label">{sidecutFeel.label}</span>
              <span className="sidecut-feel-desc">{sidecutFeel.description}</span>
            </div>
          </div>
          </div>
          </div>
        </div>

        {/* 2. Shape Tapers Group */}
        <div className="control-group">
          <button
            type="button"
            className="group-title-toggle"
            aria-expanded={openSections.shape}
            onClick={() => toggleSection('shape')}
          >
            <h2 className="group-title">2. Tail & Nose Shape</h2>
            <svg
              className={`group-chevron ${openSections.shape ? 'open' : ''}`}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`control-group-body ${openSections.shape ? '' : 'collapsed'}`}>
          <div className="control-group-body-inner">
          <div className="slider-container">
            <span className="slider-label-row" style={{ marginBottom: '6px' }}>Nose Profile Shape</span>
            <div className="btn-toggle-group">
              <button
                className={`toggle-btn ${specs.noseShape === 'rounded' ? 'active' : ''}`}
                onClick={() => handleSpecChange('noseShape', 'rounded')}
              >
                <div className="shape-btn-content">
                  <span>Rounded</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 C 4,10 10,2 18,2 C 26,2 32,10 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              <button
                className={`toggle-btn ${specs.noseShape === 'blunt' ? 'active' : ''}`}
                onClick={() => handleSpecChange('noseShape', 'blunt')}
              >
                <div className="shape-btn-content">
                  <span>Blunt</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 C 6,10 8,3 12,3 L 24,3 C 28,3 30,10 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              <button
                className={`toggle-btn ${specs.noseShape === 'pintail' ? 'active' : ''}`}
                onClick={() => handleSpecChange('noseShape', 'pintail')}
              >
                <div className="shape-btn-content">
                  <span>Pintail</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 Q 18,1 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
            </div>
          </div>

          <div className="slider-container">
            <span className="slider-label-row" style={{ marginBottom: '6px' }}>Tail Profile Shape</span>
            <div className="btn-toggle-group four-cols">
              <button
                className={`toggle-btn ${specs.tailShape === 'rounded' ? 'active' : ''}`}
                onClick={() => handleSpecChange('tailShape', 'rounded')}
              >
                <div className="shape-btn-content">
                  <span>Rounded</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 C 4,10 10,2 18,2 C 26,2 32,10 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              <button
                className={`toggle-btn ${specs.tailShape === 'blunt' ? 'active' : ''}`}
                onClick={() => handleSpecChange('tailShape', 'blunt')}
              >
                <div className="shape-btn-content">
                  <span>Blunt</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 C 6,10 8,3 12,3 L 24,3 C 28,3 30,10 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              <button
                className={`toggle-btn ${specs.tailShape === 'pintail' ? 'active' : ''}`}
                onClick={() => handleSpecChange('tailShape', 'pintail')}
              >
                <div className="shape-btn-content">
                  <span>Pintail</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 Q 18,1 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              <button
                className={`toggle-btn ${specs.tailShape === 'swallowtail' ? 'active' : ''}`}
                onClick={() => handleSpecChange('tailShape', 'swallowtail')}
              >
                <div className="shape-btn-content">
                  <span>Swallow</span>
                  <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
                    <path d="M 4,10 C 4,10 5,3 8,3 C 12,3 15,8 18,8 C 21,8 24,3 28,3 C 31,3 32,10 32,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
            </div>
          </div>
          </div>
          </div>
        </div>

        {/* 3. Camber Profile Group */}
        <div className="control-group">
          <button
            type="button"
            className="group-title-toggle"
            aria-expanded={openSections.camber}
            onClick={() => toggleSection('camber')}
          >
            <h2 className="group-title">3. Camber & Rocker</h2>
            <svg
              className={`group-chevron ${openSections.camber ? 'open' : ''}`}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`control-group-body ${openSections.camber ? '' : 'collapsed'}`}>
          <div className="control-group-body-inner">

          <div className="slider-container">
            <span className="slider-label-row" style={{ marginBottom: '6px' }}>Profile Type</span>
            <div className="btn-toggle-group">
              <button
                className={`toggle-btn ${specs.profileType === 'camber' ? 'active' : ''}`}
                onClick={() => handleSpecChange('profileType', 'camber')}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '8px 4px' }}
              >
                <span>Camber</span>
                <svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M 4,11 C 12,3 28,3 36,11" />
                  <line x1="2" y1="12" x2="38" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2,2" />
                </svg>
              </button>
              <button
                className={`toggle-btn ${specs.profileType === 'rocker' ? 'active' : ''}`}
                onClick={() => handleSpecChange('profileType', 'rocker')}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '8px 4px' }}
              >
                <span>Rocker</span>
                <svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M 4,3 C 12,11 28,11 36,3" />
                  <line x1="2" y1="12" x2="38" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2,2" />
                </svg>
              </button>
              <button
                className={`toggle-btn ${specs.profileType === 'flat' ? 'active' : ''}`}
                onClick={() => handleSpecChange('profileType', 'flat')}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '8px 4px' }}
              >
                <span>Flat</span>
                <svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="4" y1="10" x2="36" y2="10" />
                  <line x1="2" y1="12" x2="38" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2,2" />
                </svg>
              </button>
            </div>
          </div>

          {specs.profileType !== 'flat' && (
            <div className="slider-container">
              <div className="slider-label-row">
                <span className="slider-label">Profile Height</span>
                <div className="slider-value-row">
                  <input
                    id="input-camberHeight"
                    type="number"
                    className="slider-value-input"
                    min="3.0"
                    max="12.0"
                    step="0.1"
                    value={tempInputs.camberHeight}
                    onChange={(e) => handleTextInputChange('camberHeight', e.target.value, 1000)}
                    onBlur={(e) => handleTextInputBlur('camberHeight', e.target.value, 0.003, 0.012, 1000)}
                  />
                  <span className="slider-unit">mm</span>
                </div>
              </div>
              <input
                type="range"
                className="slider-input"
                min="0.003"
                max="0.012"
                step="0.0005"
                value={specs.camberHeight}
                onChange={(e) => handleSpecChange('camberHeight', parseFloat(e.target.value))}
              />
            </div>
          )}
          </div>
          </div>
        </div>

        {/* 4. Binding Insert Setup Group */}
        <div className="control-group">
          <button
            type="button"
            className="group-title-toggle"
            aria-expanded={openSections.binding}
            onClick={() => toggleSection('binding')}
          >
            <h2 className="group-title">4. Binding Insert Setup</h2>
            <svg
              className={`group-chevron ${openSections.binding ? 'open' : ''}`}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`control-group-body ${openSections.binding ? '' : 'collapsed'}`}>
          <div className="control-group-body-inner">
          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Stance Width</span>
              <div className="slider-value-row">
                <input
                  id="input-stanceWidth"
                  type="number"
                  className="slider-value-input"
                  min="17.0"
                  max="25.0"
                  step="0.1"
                  value={tempInputs.stanceWidth}
                  onChange={(e) => handleTextInputChange('stanceWidth', e.target.value, 1 / 0.0254)}
                  onBlur={(e) => handleTextInputBlur('stanceWidth', e.target.value, 0.4318, 0.635, 1 / 0.0254)}
                />
                <span className="slider-unit">in</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="0.4318"
              max="0.635"
              step="0.00254"
              value={specs.stanceWidth}
              onChange={(e) => handleSpecChange('stanceWidth', parseFloat(e.target.value))}
            />
          </div>

          <div className="slider-container">
            <div className="slider-label-row">
              <span className="slider-label">Stance Offset (Setback)</span>
              <div className="slider-value-row">
                <input
                  id="input-stanceOffset"
                  type="number"
                  className="slider-value-input"
                  min="-6.0"
                  max="6.0"
                  step="0.1"
                  value={tempInputs.stanceOffset}
                  onChange={(e) => handleTextInputChange('stanceOffset', e.target.value, 100)}
                  onBlur={(e) => handleTextInputBlur('stanceOffset', e.target.value, -0.06, 0.06, 100)}
                />
                <span className="slider-unit">cm</span>
              </div>
            </div>
            <input
              type="range"
              className="slider-input"
              min="-0.06"
              max="0.06"
              step="0.002"
              value={specs.stanceOffset}
              onChange={(e) => handleSpecChange('stanceOffset', parseFloat(e.target.value))}
            />
            <span className="input-helper-text" style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              * Negative values indicate setback stance (closer to tail) for powder riding.
            </span>
          </div>
          </div>
          </div>
        </div>

        {/* 5. Graphics Customization Group */}
        <div className="control-group">
          <button
            type="button"
            className="group-title-toggle"
            aria-expanded={openSections.graphics}
            onClick={() => toggleSection('graphics')}
          >
            <h2 className="group-title">5. Design Graphic Art sheets</h2>
            <svg
              className={`group-chevron ${openSections.graphics ? 'open' : ''}`}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div className={`control-group-body ${openSections.graphics ? '' : 'collapsed'}`}>
          <div className="control-group-body-inner">

          {/* Top sheet graphic upload */}
          <div className="upload-card">
            <div className="upload-card-header">
              <span className="upload-card-title">Top Sheet Graphic</span>
              {topGraphic && (
                <button className="remove-btn" onClick={() => removeGraphic('top')}>
                  Remove
                </button>
              )}
            </div>

            {!topGraphic ? (
              <div className="file-input-wrapper">
                <button className="upload-btn" disabled={loadingTop}>
                  {loadingTop ? (
                    <div className="spinner" />
                  ) : (
                    'Upload PSD, PNG, or JPG'
                  )}
                </button>
                <input
                  type="file"
                  accept=".psd,.png,.jpg,.jpeg"
                  onChange={(e) => handleGraphicUpload(e, 'top')}
                  disabled={loadingTop}
                />
              </div>
            ) : (
              <div className="preview-row">
                <img src={topGraphic.url} className="preview-thumbnail" alt="Top sheet preview" />
                <div className="preview-info">
                  <span className="preview-filename">Uploaded Sheet</span>
                  <span className="preview-dimensions">
                    {topGraphic.width} x {topGraphic.height} px
                  </span>
                  <div className={`validation-message ${validateSnowboardAspect(topGraphic).isValid ? 'success' : 'warning'}`}>
                    {validateSnowboardAspect(topGraphic).message}
                  </div>
                </div>
              </div>
            )}
            {parseErrorTop && <div className="validation-message warning" style={{ marginTop: '4px' }}>{parseErrorTop}</div>}
          </div>

          {/* Bottom sheet graphic upload */}
          <div className="upload-card">
            <div className="upload-card-header">
              <span className="upload-card-title">Base Sheet Graphic</span>
              {bottomGraphic && (
                <button className="remove-btn" onClick={() => removeGraphic('bottom')}>
                  Remove
                </button>
              )}
            </div>

            {!bottomGraphic ? (
              <div className="file-input-wrapper">
                <button className="upload-btn" disabled={loadingBottom}>
                  {loadingBottom ? (
                    <div className="spinner" />
                  ) : (
                    'Upload PSD, PNG, or JPG'
                  )}
                </button>
                <input
                  type="file"
                  accept=".psd,.png,.jpg,.jpeg"
                  onChange={(e) => handleGraphicUpload(e, 'bottom')}
                  disabled={loadingBottom}
                />
              </div>
            ) : (
              <div className="preview-row">
                <img src={bottomGraphic.url} className="preview-thumbnail" alt="Base preview" />
                <div className="preview-info">
                  <span className="preview-filename">Uploaded Base</span>
                  <span className="preview-dimensions">
                    {bottomGraphic.width} x {bottomGraphic.height} px
                  </span>
                  <div className={`validation-message ${validateSnowboardAspect(bottomGraphic).isValid ? 'success' : 'warning'}`}>
                    {validateSnowboardAspect(bottomGraphic).message}
                  </div>
                </div>
              </div>
            )}
            {parseErrorBottom && <div className="validation-message warning" style={{ marginTop: '4px' }}>{parseErrorBottom}</div>}
          </div>
          </div>
          </div>
        </div>

      </div>

      {/* Sidebar Actions Bottom */}
      <div className="sidebar-actions">
        <button className="primary-btn" onClick={onOpenModal}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"></path>
          </svg>
          Send Inquiry to Shop
        </button>
      </div>
    </section>
  );
}
