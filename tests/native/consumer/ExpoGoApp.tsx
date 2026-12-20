import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Alert } from './components/ui/alert';
import { Badge } from './components/ui/badge';
import { Chip } from './components/ui/chip';
import { Divider } from './components/ui/divider';
import { ProgressIndicator } from './components/ui/indicator';
import { LoadingIndicator } from './components/ui/spinner';
import { MenuItem } from './components/ui/menu-item';
import { SegmentControl } from './components/ui/segment-control';
import { Tab } from './components/ui/tab';
import { Tooltip } from './components/ui/tooltip';
import { FabMenu } from './components/ui/fab-menu';
import { Select } from './components/ui/select';

const names = ['Feedback', 'Chips', 'Tabs', 'Progress', 'FAB', 'Select'] as const;
type Page = typeof names[number];
function Control({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.control}><Text>{label}</Text></Pressable>;
}
function Marker({ text }: { text: string }) {
  return <Text style={styles.marker}>{text}</Text>;
}
function Feedback() {
  const [hint, setHint] = useState(false);
  return <>
    <Alert status="info" title="Information" message="Read instructions" />
    <Alert status="success" title="Saved successfully" message="Changes saved" />
    <Alert status="caution" title="Check your input" />
    <Alert status="error" title="Request failed" />
    <Divider testID="divider-under-alerts" />
    <View style={styles.row}>
      <Badge label="New" />
      <Badge label="Completed" type="success" size="large" />
      <Badge label="Error" type="error" />
      <Badge label="Caution" type="caution" />
    </View>
    <Control label="Show help" onPress={() => setHint(!hint)} />
    {hint && <Tooltip>Helpful information that can wrap to a second line.</Tooltip>}
  </>;
}
function Chips() {
  const [selected, setSelected] = useState(false);
  const [filters, setFilters] = useState<string[]>([]);
  const [removed, setRemoved] = useState(false);
  const [clicked, setClicked] = useState(0);
  const [disabled, setDisabled] = useState(0);
  return <>
    <Chip selected={selected} onSelectedChange={setSelected}>Select chip</Chip>
    <Marker text={'Chip: ' + selected} />
    <Chip variant="filter" label="Color"
      options={[{ value: 'red', label: 'Red' }, { value: 'blue', label: 'Blue' }, { value: 'green', label: 'Green' }]}
      selectedValues={filters} onPress={() => setFilters(filters.length ? [] : ['blue', 'red'])} />
    <Marker text={'Filters: ' + filters.length} />
    {!removed && <Chip variant="removable" removeLabel="Remove tag" onRemove={() => setRemoved(true)} onPress={() => setClicked(n => n + 1)}>Sample tag</Chip>}
    <Marker text={'Removed: ' + removed + ' / ' + clicked} />
    <Chip disabled onSelectedChange={() => setDisabled(n => n + 1)}>Disabled chip</Chip>
    <Marker text={'Disabled count: ' + disabled} />
    <Chip>Very long label for ellipsis in a selectable chip</Chip>
    <Chip variant="filter" label="Material"
      options={[{ value: 'long', label: 'Very long material name to truncate' }, { value: 'second', label: 'Second' }]}
      selectedValues={['long', 'second']} />
  </>;
}
function Tabs() {
  const [tab, setTab] = useState(true);
  const [segment, setSegment] = useState('a');
  const [count, setCount] = useState(0);
  const [removed, setRemoved] = useState(false);
  const options = [{ value: 'a', label: 'First' }, { value: 'b', label: 'Second', disabled: true }, ...(removed ? [] : [{ value: 'c', label: 'Third' }])];
  return <>
    <Tab label="Recent tab" active={tab} onActiveChange={setTab} />
    <Marker text={'Tab: ' + tab} />
    <Tab label="Disabled tab" disabled onActiveChange={() => setTab(false)} />
    <SegmentControl accessibilityLabel="View mode" value={segment} options={options} onValueChange={setSegment} />
    <Marker text={'Segment: ' + segment} />
    <Control label="Remove third" onPress={() => setRemoved(true)} />
    <MenuItem accessibilityLabel="Search menu" leftIcon="+" rightIcon="›" shortcut="K" onPress={() => setCount(n => n + 1)}>Search</MenuItem>
    <MenuItem accessibilityLabel="Disabled menu" disabled onPress={() => setCount(n => n + 100)}>Disabled</MenuItem>
    <Marker text={'Menu count: ' + count} />
  </>;
}
function Progress() {
  const [value, setValue] = useState(30);
  const [motion, setMotion] = useState(false);
  return <>
    <View style={styles.row}>{[0, 30, 50, 100].map(n => <Control key={n} label={'Set ' + n} onPress={() => setValue(n)} />)}</View>
    <Marker text={'Progress: ' + value} />
    <ProgressIndicator accessibilityLabel="Linear actual" progress={value} />
    <LoadingIndicator accessibilityLabel="Circular actual" progress={value} />
    <Control label="Toggle motion" onPress={() => setMotion(!motion)} />
    <Marker text="Clamped progress" />
    <View style={styles.row}>
      <LoadingIndicator accessibilityLabel="Full spinner" progress={120} />
      <LoadingIndicator accessibilityLabel="Empty spinner" progress={-10} />
    </View>
    {motion && <>
      <Marker text="Indeterminate bar" />
      <ProgressIndicator accessibilityLabel="Loading bar" />
      <Marker text="Continuous, cycle, and invalid progress" />
      <View style={styles.row}>
        <LoadingIndicator accessibilityLabel="Continuous spinner" />
        <LoadingIndicator accessibilityLabel="Cycle spinner" variant="cycle" />
        <LoadingIndicator accessibilityLabel="Invalid spinner" progress={NaN} />
      </View>
    </>}
  </>;
}
function FabScreen() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('none');
  return <>
    <Marker text={'FAB: ' + open + ' / ' + result} />
    <View style={styles.fab}>
      <FabMenu label="Open FAB menu" expanded={open} onExpandedChange={setOpen}
        items={[{ id: 'save', label: 'Save item', onPress: () => setResult('saved') }, { id: 'disabled', label: 'Disabled action', disabled: true, onPress: () => setResult('disabled') }]} />
    </View>
  </>;
}
function Selection() {
  const [selected, setSelected] = useState('none');
  return <>
    <Select label="Pick option" accessibilityLabel="Pick option" placeholder="Choose an option"
      options={[{ value: 'one', label: 'First option' }, { value: 'blocked', label: 'Disabled option', disabled: true }, { value: 'two', label: 'Second option' }]}
      onValueChange={setSelected} />
    <Marker text={'Selected: ' + selected} />
  </>;
}
function Screen() {
  const [page, setPage] = useState<Page>('Feedback');
  const Content = { Feedback, Chips, Tabs, Progress, FAB: FabScreen, Select: Selection }[page];
  return <SafeAreaView style={styles.root}>
    <View style={styles.tabs}>{names.map(name => <Pressable key={name} accessibilityRole="button" accessibilityLabel={'Page ' + name} onPress={() => setPage(name)} style={[styles.control, page === name && { backgroundColor: '#dce9fc' }]}><Text>{name}</Text></Pressable>)}</View>
    <View style={styles.content}><Text accessibilityRole="header" style={styles.heading}>{page + ' verification'}</Text><Content /></View>
  </SafeAreaView>;
}
export default function App() {
  return <SafeAreaProvider><Screen /></SafeAreaProvider>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 16 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingTop: 6, paddingRight: 55, paddingBottom: 6 },
  control: { padding: 8, backgroundColor: '#f4f8fe', borderRadius: 6 },
  content: { flex: 1, gap: 14, paddingTop: 8 },
  heading: { fontSize: 20, fontWeight: '700' },
  marker: { fontSize: 14, color: '#020812' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  fab: { position: 'absolute', bottom: 24, right: 8 },
});
