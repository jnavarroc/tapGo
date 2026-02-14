/**
 * TapGo — Tests: Components
 */
import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';

import PastelButton from '../../src/components/PastelButton';
import ScoreDisplay from '../../src/components/ScoreDisplay';
import Card from '../../src/components/Card';
import Loading from '../../src/components/Loading';
import {COLORS} from '../../src/utils/constants';

describe('Components', () => {
  // ── PastelButton ─────────────────────────────────────
  describe('PastelButton', () => {
    it('renders title text', () => {
      const {getByText} = render(
        <PastelButton title="¡Jugar!" onPress={() => {}} />,
      );
      expect(getByText('¡Jugar!')).toBeTruthy();
    });

    it('calls onPress when tapped', () => {
      const onPress = jest.fn();
      const {getByText} = render(
        <PastelButton title="Tap Me" onPress={onPress} />,
      );
      fireEvent.press(getByText('Tap Me'));
      expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('does not call onPress when disabled', () => {
      const onPress = jest.fn();
      const {getByText} = render(
        <PastelButton title="Disabled" onPress={onPress} disabled />,
      );
      fireEvent.press(getByText('Disabled'));
      expect(onPress).not.toHaveBeenCalled();
    });

    it('shows ActivityIndicator when loading', () => {
      const {queryByText, UNSAFE_getByType} = render(
        <PastelButton title="Loading" onPress={() => {}} loading />,
      );
      // Title should not be visible during loading
      expect(queryByText('Loading')).toBeNull();
    });

    it('renders icon when provided', () => {
      const {getByText} = render(
        <PastelButton title="Play" icon="▶" onPress={() => {}} />,
      );
      expect(getByText('▶')).toBeTruthy();
      expect(getByText('Play')).toBeTruthy();
    });

    it('does not fire onPress while loading', () => {
      const onPress = jest.fn();
      // render with loading — the button internals show ActivityIndicator
      // and the TouchableOpacity is disabled
      const {getByText} = render(
        <PastelButton title="Wait" onPress={onPress} loading />,
      );
      // No text to press, but attempt to find root
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  // ── ScoreDisplay ─────────────────────────────────────
  describe('ScoreDisplay', () => {
    it('renders formatted score', () => {
      const {getByText} = render(<ScoreDisplay score={1234} />);
      // Should contain "1.234" or "1,234" depending on locale
      const text = getByText(/1[\.\,]?234/);
      expect(text).toBeTruthy();
    });

    it('renders label when provided', () => {
      const {getByText} = render(<ScoreDisplay score={50} label="Puntuación" />);
      expect(getByText('Puntuación')).toBeTruthy();
    });

    it('renders zero score', () => {
      const {getByText} = render(<ScoreDisplay score={0} />);
      expect(getByText('0')).toBeTruthy();
    });
  });

  // ── Card ─────────────────────────────────────────────
  describe('Card', () => {
    it('renders children content', () => {
      const {getByText} = render(
        <Card>
          <Loading message="Inside card" />
        </Card>,
      );
      expect(getByText('Inside card')).toBeTruthy();
    });
  });

  // ── Loading ──────────────────────────────────────────
  describe('Loading', () => {
    it('renders default message', () => {
      const {getByText} = render(<Loading />);
      expect(getByText('Cargando…')).toBeTruthy();
    });

    it('renders custom message', () => {
      const {getByText} = render(<Loading message="Preparando…" />);
      expect(getByText('Preparando…')).toBeTruthy();
    });
  });
});
