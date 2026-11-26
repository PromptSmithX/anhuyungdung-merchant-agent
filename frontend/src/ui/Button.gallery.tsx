import { Button } from './Button';

export function ButtonGallery() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <h2 className="text-title font-semibold text-text">Button Components</h2>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary">Primary Button</Button>
        <Button variant="secondary">Secondary Button</Button>
        <Button variant="outline-brand">Outline Brand</Button>
        <Button variant="ghost">Ghost Button</Button>
        <Button variant="danger">Danger Button</Button>
      </div>
    </div>
  );
}

export default ButtonGallery;
