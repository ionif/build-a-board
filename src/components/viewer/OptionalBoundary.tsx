import { Component } from 'react';
import type { ReactNode } from 'react';

/**
 * Renders nothing if its children throw. The studio environment map is fetched from a CDN
 * at runtime, and if that request fails drei throws, which would otherwise unmount the
 * whole app. With this boundary the board just loses its reflections.
 */
export class OptionalBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Studio lighting failed to load; continuing without reflections.', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
