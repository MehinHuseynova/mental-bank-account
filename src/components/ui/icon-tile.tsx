import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { radii, sizes } from '@/theme';

type IconTileProps = {
  /** Tile color, taken from the theme by the caller. */
  backgroundColor: ColorValue;
  /** 'regular' (48 pt, onboarding), 'small' (36 pt, deposit form), 'tiny' (26 pt, past deposits). */
  size?: 'regular' | 'small' | 'tiny';
  children: ReactNode;
};

/** Small rounded square holding a letter or an icon. */
export function IconTile({ backgroundColor, size = 'regular', children }: IconTileProps) {
  return (
    <View
      style={[
        styles.tile,
        size === 'small' && styles.small,
        size === 'tiny' && styles.tiny,
        { backgroundColor },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: sizes.tile,
    height: sizes.tile,
    borderRadius: radii.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    width: sizes.tileSmall,
    height: sizes.tileSmall,
  },
  tiny: {
    width: sizes.tileTiny,
    height: sizes.tileTiny,
    borderRadius: radii.tileTiny,
  },
});
