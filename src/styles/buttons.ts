import styled from 'styled-components';
import { mobile } from './media';

export const PrimaryButton = styled.button`
  background-color: var(--accent-color);
  color: var(--text-main);
  border: none;
  padding: 14px 20px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 4px 15px rgba(36, 74, 115, 0.4);

  &:hover {
    background-color: var(--accent-color-hover);
    transform: translateY(-1px);
  }

  ${mobile} {
    padding: 10px 16px;
    font-size: 13px;
    border-radius: 6px;
  }
`;

export const SecondaryButton = styled.button`
  background-color: transparent;
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;

  &:hover {
    background-color: var(--bg-secondary);
    border-color: var(--text-muted);
  }

  ${mobile} {
    padding: 10px 16px;
    font-size: 11px;
    border-radius: 6px;
  }
`;
