import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryCase, StoryOverview } from '../components/StoryDeviceFrame.js';
import { Badge } from '@/packages/ui/src/badge/Badge/Badge.js';

const sizes = ['medium', 'large'] as const;
const types = ['neutral', 'error', 'success', 'caution'] as const;

const sizeNames = {
  large: 'Large',
  medium: 'Medium',
} as const;

const meta = {
  title: '컴포넌트/Badge',
  component: Badge,
  args: {
    label: 'ELI 라이브러리',
    size: 'medium',
    type: 'neutral',
  },
  argTypes: {
    label: {
      name: '텍스트',
      control: 'text',
      description: '배지에 표시할 짧은 상태나 분류 문구예요.',
    },
    size: {
      name: '크기',
      control: 'inline-radio',
      options: sizes,
      description: '배지의 크기예요.',
    },
    type: {
      name: '종류',
      control: 'inline-radio',
      options: types,
      description: '배지가 전달하는 의미에 맞는 색상을 사용해요.',
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/* 네 가지 종류와 두 가지 크기를 한눈에 확인해요. */
export const Overview: Story = {
  name: '한눈에 보기',
  parameters: { controls: { disable: true } },
  render: () => (
    <StoryOverview>
      {types.map(type => (
        <StoryCase key={type} title={type}>
          <div style={{ display: 'flex', gap: 12 }}>
            {sizes.map(size => (
              <div key={size} style={{ display: 'grid', gap: 4 }}>
                <span style={{ color: '#8b98aa', fontSize: 11 }}>{sizeNames[size]}</span>
                <Badge label="ELI 라이브러리" size={size} type={type} />
              </div>
            ))}
          </div>
        </StoryCase>
      ))}
    </StoryOverview>
  ),
};

/* 공개 props를 바꿔 배지 하나를 직접 확인해요. */
export const Playground: Story = {
  name: '직접 바꿔보기',
};
