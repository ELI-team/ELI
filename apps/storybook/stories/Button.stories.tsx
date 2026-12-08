import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryCase, StoryOverview } from '../components/StoryDeviceFrame.js';
import { Button } from '@/packages/ui/src/button/Button/Button.js';

const colors = ['brand', 'neutral'] as const;
const sizes = ['large', 'medium'] as const;
const variants = ['solid', 'outline', 'ghost'] as const;

const colorNames = {
  brand: 'Brand',
  neutral: 'Neutral',
} as const;

const sizeNames = {
  large: 'Large',
  medium: 'Medium',
} as const;

const variantNames = {
  solid: 'Solid',
  outline: 'Outline',
  ghost: 'Ghost',
} as const;

interface ButtonGalleryProps {
  description: string;
  disabled?: boolean;
  title: string;
}

function ButtonGallery({ description, disabled = false, title }: ButtonGalleryProps) {
  return (
    <StoryCase description={description} title={title}>
      <div style={{ display: 'grid', gap: 32, minWidth: 560 }}>
        {colors.map(color => (
          <section key={color} style={{ display: 'grid', gap: 20 }}>
          <h2 style={{ fontSize: 20, margin: 0 }}>{colorNames[color]}</h2>

          {sizes.map(size => (
            <div key={size} style={{ display: 'grid', gap: 12 }}>
              <h3 style={{ color: '#4b5668', fontSize: 14, margin: 0 }}>{sizeNames[size]}</h3>

              <div
                style={{
                  alignItems: 'start',
                  display: 'grid',
                  gap: 20,
                  gridTemplateColumns: 'repeat(3, minmax(140px, max-content))',
                }}
              >
                {variants.map(variant => (
                  <div key={variant} style={{ display: 'grid', gap: 8 }}>
                    <span style={{ color: '#6c788a', fontSize: 12 }}>{variantNames[variant]}</span>
                    <Button
                      color={color}
                      disabled={disabled}
                      label="버튼"
                      size={size}
                      style={{ justifySelf: 'start' }}
                      variant={variant}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          </section>
        ))}
      </div>
    </StoryCase>
  );
}

const meta = {
  title: '컴포넌트/Button',
  component: Button,
  args: {
    label: '버튼',
    color: 'brand',
    disabled: false,
    icon: true,
    size: 'large',
    type: 'button',
    variant: 'solid',
  },
  argTypes: {
    label: {
      name: '텍스트',
      control: 'text',
      description: '버튼에 표시할 문구예요.',
    },
    icon: {
      name: '아이콘 표시',
      control: 'boolean',
      description: '버튼 왼쪽에 기본 Plus 아이콘을 표시해요.',
    },
    backgroundColor: {
      name: '배경색 직접 지정',
      control: 'color',
      description: '모든 상태의 일반 CSS 배경색보다 우선해요. Hover·Pressed·Disabled 배경색도 이 색상으로 표시돼요. 상태별 색상을 클래스로 정할 때는 비워둬요.',
    },
    width: {
      name: '가로 크기',
      control: 'text',
      description: '버튼의 가로 크기예요. px, %, rem 등을 사용하며 style의 width보다 우선해요. 반응형 너비를 클래스로 정할 때는 비워둬요.',
    },
    height: {
      name: '세로 크기',
      control: 'text',
      description: '크기별 기본 높이와 style의 height보다 우선해요. 반응형 높이를 클래스로 정할 때는 비워둬요.',
    },
    color: {
      name: '색상',
      control: 'inline-radio',
      options: colors,
      description: '버튼의 색상 조합이에요. 조합 선택 기준은 디자이너와 합의 중이에요.',
    },
    size: {
      name: '크기',
      control: 'inline-radio',
      options: sizes,
      description: '버튼의 기본 크기예요. 크기 선택 기준은 디자이너와 합의 중이에요.',
    },
    variant: {
      name: '형태',
      control: 'inline-radio',
      options: variants,
      description: '버튼의 형태예요. 형태 선택 기준은 디자이너와 합의 중이에요.',
    },
    disabled: {
      name: '비활성화',
      control: 'boolean',
      description: '`true`면 버튼을 비활성화해요. 기본값은 `false`예요.',
    },
    type: {
      name: '버튼 타입',
      control: 'select',
      options: ['button', 'submit', 'reset'],
      description: 'HTML button 요소의 동작 타입이에요.',
    },
  },
  render: ({ icon, ...args }) => <Button {...args} icon={icon ? undefined : null} />,
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/* 주요 디자인 조합과 실제 Hover, Pressed 상호작용을 한눈에 확인해요. */
export const Variants: Story = {
  name: '한눈에 보기',
  parameters: { controls: { disable: true } },
  render: () => (
    <StoryOverview description="색상·형태·크기의 사용 기준은 디자이너와 합의 중이며, 이 화면에서는 정의된 디자인 조합만 비교해요.">
      <ButtonGallery
        description="버튼 위에 마우스를 올리거나 누른 채로 Hover와 Pressed 상태를 확인해요."
        title="기본 상태"
      />
      <ButtonGallery description="전체 디자인 조합의 비활성화 상태예요." disabled title="비활성화" />
    </StoryOverview>
  ),
};

/* 공개 props를 바꿔 버튼 하나를 직접 확인해요. */
export const Playground: Story = {
  name: '직접 바꿔보기',
};
