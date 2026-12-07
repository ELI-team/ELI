import { useCallback, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { findNodeHandle, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassBackdrop, GlassTarget } from '@eli-design/native-glass';
import { Button } from './components/ui/button';
import { IconButton } from './components/ui/icon-button';
import { Checkbox } from './components/ui/checkbox';
import { Radio } from './components/ui/radio';
import { Toggle } from './components/ui/toggle';
import { TextField } from './components/ui/text-field';
import { TextArea } from './components/ui/textarea';
import { Select } from './components/ui/select';
import { Slider } from './components/ui/slider';
import { Modal } from './components/ui/modal';
import { SnackBar } from './components/ui/snackbar';
import { FabMenu } from './components/ui/fab-menu';
import { NavigationBar } from './components/ui/navigation-bar';
import { NavigationBarGlass } from './components/ui/navigation-bar-glass';
import { NavigationDrawer } from './components/ui/drawer';
import { NavigationDrawerCategory } from './components/ui/navigation-drawer-category';
import { NavigationDrawerMenu } from './components/ui/navigation-drawer-menu';

function CheckedBackdrop({ targetTag, notify, report }: {
  targetTag: number | null;
  notify: (ready: boolean) => void;
  report: (ready: boolean) => void;
}) {
  const onAvailabilityChange = useCallback((ready: boolean) => {
    notify(ready);
    report(ready);
  }, [notify, report]);
  return <GlassBackdrop targetTag={targetTag} onAvailabilityChange={onAvailabilityChange} />;
}

const items = ['Home', 'Search', 'Settings'].map(value => ({
  value, label: value, outlinedIcon: '○', filledIcon: '●',
}));

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <NativeConsumer />
    </SafeAreaProvider>
  );
}

function NativeConsumer() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('Home');
  const [radio, setRadio] = useState('A');
  const [message, setMessage] = useState('');
  const [dialog, setDialog] = useState(false);
  const [notice, setNotice] = useState(false);
  const [blur, setBlur] = useState(true);
  const [backdropReady, setBackdropReady] = useState(false);
  const [targetTag, setTargetTag] = useState<number | null>(null);
  const target = useRef<ComponentRef<typeof GlassTarget>>(null);
  const opener = useRef<ComponentRef<typeof Pressable>>(null);
  const measureTarget = useCallback(() => setTargetTag(findNodeHandle(target.current) ?? null), []);

  const backdrop = blur ? { renderBackdrop: (onAvailabilityChange: (ready: boolean) => void) =>
    <CheckedBackdrop targetTag={targetTag} notify={onAvailabilityChange} report={setBackdropReady} /> } : {};

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <GlassTarget ref={target} onLayout={measureTarget} style={styles.root}>
        <ScrollView contentContainerStyle={[styles.content, {
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 160,
          paddingLeft: insets.left + 16,
          paddingRight: insets.right + 16,
        }]} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>ELI Native {tab}</Text>
          <Text>{blur && backdropReady ? 'Backdrop ready' : 'Opaque backdrop'}</Text>
          {message !== '' && <Text>{message}</Text>}
          <NavigationBar accessibilityLabel="Standard navigation" items={items} value={tab} onValueChange={setTab} />
          <View style={styles.row}>
            <Button icon={null} onPress={() => setBlur(!blur)}>Blur {blur ? 'on' : 'off'}</Button>
            <IconButton accessibilityLabel="Show notification" onPress={() => setNotice(true)} />
          </View>
          <TextField label="Name" onChangeText={setMessage} />
          <TextArea label="Details" />
          <View style={styles.row}>
            <Checkbox accessibilityLabel="Consent" />
            <Radio accessibilityLabel="Option A" checked={radio === 'A'} onCheckedChange={() => setRadio('A')} />
            <Radio accessibilityLabel="Option B" checked={radio === 'B'} onCheckedChange={() => setRadio('B')} />
            <Toggle accessibilityLabel="Alerts" />
          </View>
          <Select label="Select item" options={[{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }]} onValueChange={setMessage} />
          <Slider accessibilityLabel="Level" showMarker showValueIndicator onValueChange={value => setMessage(String(value))} />
          <Slider accessibilityLabel="Range" variant="range" showLeftValueIndicator showRightValueIndicator />
          <Button ref={opener} icon={null} onPress={() => setDialog(true)}>Open dialog</Button>
          <NavigationDrawer accessibilityLabel="Drawer" onValueChange={setMessage}>
            <NavigationDrawerCategory label="Category" />
            <NavigationDrawerMenu value="direct" label="Direct" />
            <NavigationDrawerMenu value="parent" label="Parent" subItems={[{ value: 'child', label: 'Child' }]} />
          </NavigationDrawer>
          <View style={styles.dark} />
          <View style={styles.colored} />
        </ScrollView>
      </GlassTarget>
      {notice && <SnackBar duration={3000} onOpenChange={setNotice} action="Dismiss" onAction={() => setNotice(false)}>Notification</SnackBar>}
      <View style={[styles.fab, { right: insets.right + 24, bottom: insets.bottom + 80 }]}>
        <FabMenu label="Actions" items={[{ id: 'save', label: 'Save', onPress: () => setMessage('Saved') }]} />
      </View>
      <View pointerEvents="box-none" style={[styles.bottom, {
        bottom: insets.bottom + 8,
        left: insets.left,
        right: insets.right,
      }]}>
        <View style={styles.glassFrame}>
          <NavigationBarGlass accessibilityLabel="Glass navigation" items={items} value={tab} onValueChange={setTab} {...backdrop} />
        </View>
      </View>
      <Modal title="Confirm" message="Continue?" open={dialog} onOpenChange={setDialog} returnFocusRef={opener} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  content: { gap: 20 },
  title: { fontSize: 24, fontWeight: '700' },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  fab: { position: 'absolute' },
  bottom: { position: 'absolute', alignItems: 'center' },
  glassFrame: { width: '100%', maxWidth: 528 },
  dark: { height: 180, backgroundColor: '#020812' },
  colored: { height: 180, backgroundColor: '#3584fb' },
});
