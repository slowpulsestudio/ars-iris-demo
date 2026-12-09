import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Banner, type BannerProps } from '@iris/components/Banner/Banner.js';
import { Button } from '@iris/components/Button/Button.js';

type BannerStoryArgs = BannerProps & {
  showActions: boolean;
  showSupportingText: boolean;
};

function BannerDemo({ showActions, showSupportingText, ...args }: BannerStoryArgs) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const dismiss = () => {
    args.onDismiss?.();
    setVisible(false);
  };

  return (
    <Banner
      {...args}
      onDismiss={dismiss}
      children={showSupportingText ? args.children : undefined}
      actions={showActions ? (
        <>
          <Button size="s" onClick={view}>View</Button>
          <Button size="s" variant="secondary" onClick={dismiss}>Dismiss</Button>
        </>
      ) : undefined}
    />
  );
}

const view = fn().mockName('View');

const meta = {
  title: 'Iris new/Banners',
  component: Banner,
  parameters: {
    docs: {
      description: { component: 'Figma: Iris UI Kit · Banner · 350:1543' },
    },
  },
  args: {
    title: 'Moonbase Alpha-4',
    children: 'You are currently logged in from Moonbase Alpha-4, located on Luna.',
    onDismiss: fn(),
    showActions: true,
    showSupportingText: true,
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'warning', 'error', 'success'] },
    children: { control: 'text' },
    showActions: { control: 'boolean' },
    showSupportingText: { control: 'boolean' },
    actions: { control: false },
    onDismiss: { control: false },
  },
  render: (args) => <BannerDemo {...args} />,
} satisfies Meta<BannerStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const InfoColored: Story = {
  args: {
    colored: true,
    title: 'Arrival of crew',
    children: 'Crew-2 astronauts arrive at the space station.',
  },
};

const warning = {
  tone: 'warning',
  title: 'Safety checks incomplete',
  children: 'Safety checks must be completed before this mission can be approved for launch.',
} satisfies Partial<BannerProps>;

export const Warning: Story = { args: warning };
export const WarningColored: Story = { args: { ...warning, colored: true } };

const error = {
  tone: 'error',
  title: 'Safety checks have failed',
  children: 'An issue has been discovered with your fuel mixture ratios. Please reconfigure your fuel mixture and perform safety checks again.',
} satisfies Partial<BannerProps>;

export const Error: Story = { args: error };
export const ErrorColored: Story = { args: { ...error, colored: true } };

const success = {
  tone: 'success',
  title: 'Ready for lift-off',
  children: 'Safety checks are complete, and this mission has been approved for launch.',
} satisfies Partial<BannerProps>;

export const Success: Story = { args: success };
export const SuccessColored: Story = { args: { ...success, colored: true } };
