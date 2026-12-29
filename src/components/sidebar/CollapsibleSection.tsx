import { useState } from 'react';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { mobile } from '../../styles/media';

/** A sidebar group whose body can be folded away. Starts open. */
export function CollapsibleSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);

  return (
    <Group>
      <TitleButton type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Title>{title}</Title>
        <Chevron $open={open} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
        </Chevron>
      </TitleButton>
      <Body $collapsed={!open}>
        <BodyInner>{children}</BodyInner>
      </Body>
    </Group>
  );
}

const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  ${mobile} {
    gap: 10px;
  }
`;

const TitleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  background: none;
  border: none;
  border-bottom: 1px solid var(--border-color);
  padding: 0;
  cursor: pointer;
  text-align: left;
`;

const Title = styled.h2`
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 700;
  color: #ffffff;
  padding-bottom: 8px;

  ${mobile} {
    font-size: 11px;
  }
`;

const Chevron = styled.svg<{ $open: boolean }>`
  flex-shrink: 0;
  color: var(--text-muted);
  transition: transform 0.2s ease;
  margin-bottom: 8px;
  ${(p) => p.$open && 'transform: rotate(180deg);'}
`;

/** Animates open and closed by easing the grid row between its content height and 0. */
const Body = styled.div<{ $collapsed: boolean }>`
  display: grid;
  grid-template-rows: ${(p) => (p.$collapsed ? '0fr' : '1fr')};
  transition: grid-template-rows 0.25s ease;
`;

const BodyInner = styled.div`
  overflow: hidden;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
