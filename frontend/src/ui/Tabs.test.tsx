import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';

describe('Tabs component', () => {
  it('switches tab on trigger key or click in folder variant', () => {
    const handleChange = vi.fn();
    render(
      <Tabs defaultValue="nap" onValueChange={handleChange} variant="folder">
        <TabsList>
          <TabsTrigger value="nap">Nạp tiền</TabsTrigger>
          <TabsTrigger value="rut">Rút tiền</TabsTrigger>
        </TabsList>
        <TabsContent value="nap">Nội dung nạp</TabsContent>
        <TabsContent value="rut">Nội dung rút</TabsContent>
      </Tabs>
    );

    const napTab = screen.getByRole('tab', { name: /nạp tiền/i });
    const rutTab = screen.getByRole('tab', { name: /rút tiền/i });
    expect(napTab).toHaveAttribute('data-state', 'active');
    expect(screen.getByText('Nội dung nạp')).toBeInTheDocument();

    fireEvent.keyDown(rutTab, { key: 'Enter' });

    expect(rutTab).toHaveAttribute('data-state', 'active');
    expect(handleChange).toHaveBeenCalledWith('rut');
    expect(screen.getByText('Nội dung rút')).toBeInTheDocument();
  });

  it('renders underline variant correctly', () => {
    render(
      <Tabs defaultValue="t1" variant="underline">
        <TabsList>
          <TabsTrigger value="t1">Tab 1</TabsTrigger>
          <TabsTrigger value="t2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="t1">Content 1</TabsContent>
      </Tabs>
    );

    const activeTab = screen.getByRole('tab', { name: 'Tab 1' });
    expect(activeTab).toHaveAttribute('data-state', 'active');
  });
});
