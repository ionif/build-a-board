import { startTransition, useCallback, useReducer } from 'react';
import styled from 'styled-components';
import { InquiryModal } from './components/inquiry/InquiryModal';
import { Sidebar } from './components/sidebar/Sidebar';
import { Viewer } from './components/viewer/Viewer';
import { appReducer, initialState } from './state/appReducer';
import { GlobalStyle } from './styles/GlobalStyle';
import { mobile } from './styles/media';
import type { BoardOrientation, BoardSide, SnowboardSpecs, ViewSide } from './types';
import type { AppAction } from './state/types';
import { buildDesignPackage, designFileName, downloadFile } from './utils/designPackage';
import { sendInquiry, validateInquiry } from './utils/inquiry';
import { processGraphicUpload } from './utils/psdParser';
import { generateTextData } from './utils/specFormatter';

const errorMessage = (err: unknown, fallback: string) => (err instanceof Error && err.message) || fallback;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { specs, graphics, inquiry } = state;
  // Handlers passed to the memoised Viewer and Sidebar are stable (they only use
  // `dispatch`), so those components re-render only when their data changes.

  const setSpec = useCallback(<K extends keyof SnowboardSpecs>(key: K, value: SnowboardSpecs[K]) => {
    // Spec changes rebuild the 3D model; a transition keeps the sliders responsive meanwhile.
    // TypeScript can't match a generic key to its member of the action union, hence the cast.
    startTransition(() => dispatch({ type: 'SET_SPEC', key, value } as AppAction));
  }, []);

  const uploadGraphic = useCallback(async (side: BoardSide, file: File) => {
    dispatch({ type: 'GRAPHIC_LOADING', side });
    try {
      const graphic = await processGraphicUpload(file);
      dispatch({ type: 'GRAPHIC_LOADED', side, graphic, file });
    } catch (err) {
      console.error(err);
      dispatch({ type: 'GRAPHIC_FAILED', side, error: errorMessage(err, 'Failed to parse image file.') });
    }
  }, []);

  const removeGraphic = useCallback((side: BoardSide) => dispatch({ type: 'GRAPHIC_REMOVED', side }), []);
  const openInquiry = useCallback(() => dispatch({ type: 'SET_INQUIRY_OPEN', open: true }), []);
  const setViewSide = useCallback((viewSide: ViewSide) => dispatch({ type: 'SET_VIEW_SIDE', viewSide }), []);
  const setOrientation = useCallback(
    (orientation: BoardOrientation) => dispatch({ type: 'SET_ORIENTATION', orientation }),
    [],
  );

  const artwork = { topGraphicFile: graphics.top.file, bottomGraphicFile: graphics.bottom.file };

  const send = async () => {
    const problem = validateInquiry(inquiry);
    if (problem) {
      dispatch({ type: 'SEND_FAILED', error: problem });
      return;
    }
    dispatch({ type: 'SEND_STARTED' });
    try {
      const { packAttached } = await sendInquiry({ form: inquiry, specs, ...artwork });
      dispatch({ type: 'SEND_SUCCEEDED', packAttached });
    } catch (err) {
      console.error(err);
      dispatch({
        type: 'SEND_FAILED',
        error: errorMessage(err, 'Failed to send specifications. Please try downloading the blueprint instead.'),
      });
    }
  };

  const download = async () => {
    const specSheet = generateTextData({ name: inquiry.name, email: inquiry.email, specs, ...artwork });
    try {
      downloadFile(await buildDesignPackage({ specs, specSheet, ...artwork }), designFileName(specs));
    } catch (err) {
      console.error('Failed to generate ZIP download package:', err);
      alert('Failed to generate zip file. Downloading standard text file instead.');
      downloadFile(new Blob([specSheet], { type: 'text/plain' }), designFileName(specs, 'txt'));
    }
  };

  return (
    <AppLayout>
      <GlobalStyle />
      <Viewer
        specs={specs}
        topGraphic={graphics.top.graphic}
        bottomGraphic={graphics.bottom.graphic}
        viewSide={state.viewSide}
        orientation={state.orientation}
        onViewSideChange={setViewSide}
        onOrientationChange={setOrientation}
      />

      <Sidebar
        specs={specs}
        graphics={graphics}
        onSpecChange={setSpec}
        onUpload={uploadGraphic}
        onRemoveGraphic={removeGraphic}
        onOpenInquiry={openInquiry}
      />

      {state.isInquiryOpen && (
        <InquiryModal
          specs={specs}
          hasTopGraphic={graphics.top.graphic !== null}
          hasBottomGraphic={graphics.bottom.graphic !== null}
          form={inquiry}
          isSending={state.isSending}
          sendStatus={state.sendStatus}
          sendError={state.sendError}
          onClose={() => dispatch({ type: 'SET_INQUIRY_OPEN', open: false })}
          onFieldChange={(field, value) => dispatch({ type: 'SET_INQUIRY_FIELD', field, value })}
          packAttached={state.packAttached}
          onSend={send}
          onDownload={download}
        />
      )}
    </AppLayout>
  );
}

/** Viewer on the left, sidebar on the right; stacked on phones. */
const AppLayout = styled.div`
  display: flex;
  width: 100vw;
  height: 100vh;
  background-color: var(--bg-primary);
  overflow: hidden;

  ${mobile} {
    flex-direction: column;
    height: 100vh;
    height: -webkit-fill-available; /* follows iOS Safari's moving address bar */
  }
`;

