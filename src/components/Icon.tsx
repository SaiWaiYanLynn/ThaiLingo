import { SymbolView, type SymbolViewProps } from 'expo-symbols';

interface Props {
  name: string; // SF Symbol name; Android uses the Material Symbol from the table below
  size?: number;
  color: string;
}

// SF Symbols only exist on iOS. This table gives Android (and web) the matching Material Symbol.
const MATERIAL: Record<string, string> = {
  'hand.wave.fill': 'waving_hand',
  'car.fill': 'directions_car',
  'fork.knife': 'restaurant',
  'bag.fill': 'shopping_bag',
  'mappin.and.ellipse': 'location_on',
  'cross.case.fill': 'medical_services',
  airplane: 'flight',
  'doc.text.fill': 'description',
  'graduationcap.fill': 'school',
  'text.bubble.fill': 'chat_bubble',
  'bell.fill': 'room_service',
  'hands.sparkles.fill': 'spa',
  'heart.fill': 'favorite',
  heart: 'favorite',
  'textformat.abc': 'abc',
  'phone.fill': 'call',
  xmark: 'close',
  'xmark.circle.fill': 'cancel',
  'person.wave.2.fill': 'record_voice_over',
  'questionmark.circle': 'help',
  magnifyingglass: 'search',
  'text.magnifyingglass': 'search',
  'chevron.left': 'chevron_left',
  'chevron.right': 'chevron_right',
  'speaker.wave.2.fill': 'volume_up',
  'sun.max.fill': 'light_mode',
  'moon.fill': 'dark_mode',
  'stop.fill': 'stop',
  'play.fill': 'play_arrow',
};

export function Icon({ name, size = 24, color }: Props) {
  const material = MATERIAL[name];
  return (
    <SymbolView
      name={{ ios: name, android: material, web: material } as SymbolViewProps['name']}
      size={size}
      tintColor={color}
      type="monochrome"
    />
  );
}
